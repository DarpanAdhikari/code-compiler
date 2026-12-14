(function () {
  var MAX_STRING = 10000;
  var MAX_ITEMS = 50;
  var MAX_KEYS = 50;

  var send = function (type, message, extra) {
    try {
      var payload = { source: 'drp-preview', type: type, message: message };
      if (extra) {
        for (var key in extra) {
          if (Object.prototype.hasOwnProperty.call(extra, key)) {
            payload[key] = extra[key];
          }
        }
      }
      window.parent.postMessage(payload, '*');
    } catch (error) {}
  };

  var sendNetwork = function (payload) {
    try {
      window.parent.postMessage(
        { source: 'drp-preview', type: 'network', network: payload },
        '*',
      );
    } catch (error) {}
  };

  var serialize = function (value, depth, seen) {
    if (value === null) return { type: 'null', preview: 'null' };
    var type = typeof value;
    if (type === 'undefined') return { type: 'undefined', preview: 'undefined' };
    if (type === 'string') {
      return {
        type: 'string',
        preview: value.length > 300 ? value.slice(0, 300) + '…' : value,
        value: value.length > MAX_STRING ? value.slice(0, MAX_STRING) + '…' : value,
      };
    }
    if (type === 'number' || type === 'boolean' || type === 'bigint') {
      return { type: type, preview: String(value), value: String(value) };
    }
    if (type === 'function') {
      return {
        type: 'function',
        preview: 'ƒ ' + (value.name || 'anonymous') + '()',
      };
    }
    if (type === 'symbol') {
      return { type: 'symbol', preview: String(value), value: String(value) };
    }

    if (seen.indexOf(value) !== -1) {
      return { type: 'circular', preview: '[Circular]' };
    }

    if (depth > 2) {
      var constructorName = 'Object';
      try {
        constructorName =
          Object.prototype.toString.call(value) === '[object Array]'
            ? 'Array'
            : (value.constructor && value.constructor.name) || 'Object';
      } catch (error) {}
      return {
        type: 'object',
        preview: constructorName + ' {…}',
        truncated: true,
      };
    }

    var nextSeen = seen.concat([value]);
    var isArray = Object.prototype.toString.call(value) === '[object Array]';

    if (typeof Element !== 'undefined' && value instanceof Element) {
      var markup = '';
      try {
        markup = value.outerHTML || '<' + value.tagName.toLowerCase() + '>';
      } catch (error) {}
      return {
        type: 'dom',
        preview: markup.length > 300 ? markup.slice(0, 300) + '…' : markup,
        value: markup.length > 2000 ? markup.slice(0, 2000) + '…' : markup,
      };
    }

    if (value instanceof Error) {
      return {
        type: 'error',
        preview:
          (value.name || 'Error') + ': ' + String(value.message || ''),
        value: {
          type: 'string',
          preview: String(value.message || ''),
          value: String(value.message || ''),
        },
        stack: typeof value.stack === 'string' ? value.stack : undefined,
      };
    }

    if (value instanceof Date) {
      var date = '';
      try {
        date = value.toISOString();
      } catch (error) {
        date = String(value);
      }
      return { type: 'date', preview: date, value: date };
    }

    if (value instanceof RegExp) {
      return { type: 'regexp', preview: String(value), value: String(value) };
    }

    if (isArray) {
      var items = [];
      var length = value.length;
      var itemCount = Math.min(length, MAX_ITEMS);
      for (var index = 0; index < itemCount; index += 1) {
        items.push(serialize(value[index], depth + 1, nextSeen));
      }
      return {
        type: 'array',
        preview: 'Array(' + length + ')',
        value: items,
        length: length,
        truncated: length > MAX_ITEMS,
      };
    }

    var keys = [];
    try {
      keys = Object.keys(value);
    } catch (error) {}
    var properties = {};
    var keyCount = Math.min(keys.length, MAX_KEYS);
    for (var keyIndex = 0; keyIndex < keyCount; keyIndex += 1) {
      var key = keys[keyIndex];
      try {
        properties[key] = serialize(value[key], depth + 1, nextSeen);
      } catch (error) {
        properties[key] = {
          type: 'unknown',
          preview: '[Unreadable]',
        };
      }
    }

    var name = 'Object';
    try {
      if (value.constructor && value.constructor.name) name = value.constructor.name;
    } catch (error) {}

    return {
      type: 'object',
      preview:
        name +
        (keys.length ? ' {' + keys.slice(0, 3).join(', ') + (keys.length > 3 ? ', …' : '') + '}' : ' {}'),
      value: properties,
      keys: keys.length,
      truncated: keys.length > MAX_KEYS,
    };
  };

  var formatArgs = function (args) {
    var serialized = args.map(function (arg) {
      return serialize(arg, 0, []);
    });
    return {
      text: serialized
        .map(function (item, index) {
          return typeof args[index] === 'string' ? args[index] : item.preview;
        })
        .join(' '),
      args: serialized,
    };
  };

  ['log', 'info', 'warn', 'error'].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      var args = Array.prototype.slice.call(arguments);
      var formatted = formatArgs(args);
      send(level, formatted.text, { args: formatted.args });
      if (original) {
        try {
          original.apply(console, arguments);
        } catch (error) {}
      }
    };
  });

  var originalClear = console.clear;
  console.clear = function () {
    send('clear', '');
    if (originalClear) {
      originalClear.apply(console, arguments);
    }
  };

  window.addEventListener('error', function (event) {
    var stack = '';
    try {
      stack = (event.error && event.error.stack) || '';
    } catch (error) {}
    send(
      'error',
      event.message +
        (event.lineno ? ' at line ' + event.lineno + ':' + event.colno : ''),
      {
        stack: stack,
        filename: event.filename || '',
        line: event.lineno || 0,
        column: event.colno || 0,
      },
    );
  });

  window.addEventListener('unhandledrejection', function (event) {
    var reason = event.reason;
    var formatted = serialize(reason, 0, []);
    var stack = '';
    try {
      stack = (reason && reason.stack) || '';
    } catch (error) {}
    send('error', 'Unhandled promise rejection: ' + formatted.preview, {
      stack: stack,
    });
  });

  var nextNetworkIdValue = 0;
  var nextNetworkId = function () {
    nextNetworkIdValue += 1;
    return 'net-' + nextNetworkIdValue + '-' + Date.now().toString(36);
  };

  var now = function () {
    return typeof performance !== 'undefined' && performance.now
      ? performance.now()
      : Date.now();
  };

  var requestUrl = function (input) {
    if (typeof input === 'string') return input;
    if (input && input.url) return input.url;
    try {
      return String(input);
    } catch (error) {
      return '';
    }
  };

  var requestMethod = function (input, init) {
    if (init && init.method) return String(init.method).toUpperCase();
    if (input && input.method) return String(input.method).toUpperCase();
    return 'GET';
  };

  var headersToObject = function (headers) {
    var result = {};
    if (!headers) return result;
    try {
      if (typeof Headers !== 'undefined' && headers instanceof Headers) {
        headers.forEach(function (value, key) {
          result[key] = String(value);
        });
        return result;
      }
      if (Array.isArray(headers)) {
        headers.forEach(function (pair) {
          if (pair && pair.length >= 2) {
            result[String(pair[0])] = String(pair[1]);
          }
        });
        return result;
      }
      if (typeof headers === 'object') {
        Object.keys(headers).forEach(function (key) {
          result[key] = String(headers[key]);
        });
      }
    } catch (error) {}
    return result;
  };

  var mergeHeaders = function (first, second) {
    var merged = {};
    var source = headersToObject(first);
    var target = headersToObject(second);
    Object.keys(source).forEach(function (key) {
      merged[key] = source[key];
    });
    Object.keys(target).forEach(function (key) {
      merged[key] = target[key];
    });
    return merged;
  };

  var requestHeaders = function (input, init) {
    var fromInput =
      input && typeof input === 'object' && input.headers ? input.headers : null;
    return mergeHeaders(fromInput, init && init.headers);
  };

  var simplifyBody = function (body) {
    if (body === null || body === undefined) return undefined;
    try {
      if (typeof body === 'string') return body.slice(0, MAX_STRING);
      if (typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams) {
        return body.toString().slice(0, MAX_STRING);
      }
      if (typeof FormData !== 'undefined' && body instanceof FormData) {
        return '[FormData]';
      }
      if (typeof Blob !== 'undefined' && body instanceof Blob) {
        return '[Blob ' + body.size + ' bytes]';
      }
      if (typeof ArrayBuffer !== 'undefined' && body instanceof ArrayBuffer) {
        return '[ArrayBuffer ' + body.byteLength + ' bytes]';
      }
      if (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView(body)) {
        return '[' + body.constructor.name + ' ' + body.byteLength + ' bytes]';
      }
    } catch (error) {}
    return '[body]';
  };

  var responseSize = function (headers) {
    try {
      var value = headers && headers.get ? headers.get('content-length') : null;
      var size = value ? Number(value) : NaN;
      return isFinite(size) ? size : null;
    } catch (error) {
      return null;
    }
  };

  var responsePreview = function (response) {
    try {
      var type =
        response.headers && response.headers.get
          ? response.headers.get('content-type') || ''
          : '';
      if (type && !/(text|json|xml|javascript|html)/i.test(type)) {
        return Promise.resolve(null);
      }
      if (!response.body || typeof response.body.getReader !== 'function') {
        return Promise.resolve(null);
      }
      var reader = response.clone().body.getReader();
      var decoder = typeof TextDecoder !== 'undefined' ? new TextDecoder() : null;
      if (!decoder) return Promise.resolve(null);
      var text = '';
      var pump = function () {
        return reader.read().then(function (result) {
          if (result.done) return text;
          text += decoder.decode(result.value, { stream: true });
          if (text.length >= 4096) {
            try {
              reader.cancel();
            } catch (error) {}
            return text.slice(0, 4096);
          }
          return pump();
        });
      };
      return pump().catch(function () {
        return null;
      });
    } catch (error) {
      return Promise.resolve(null);
    }
  };

  var mockRules = [];

  var findMock = function (method, url) {
    var requestedMethod = String(method || 'GET').toUpperCase();
    for (var index = 0; index < mockRules.length; index += 1) {
      var rule = mockRules[index];
      if (!rule || rule.enabled === false) continue;
      if (String(rule.method || 'GET').toUpperCase() !== requestedMethod) continue;
      if (String(rule.url || '') !== String(url || '')) continue;
      return rule;
    }
    return null;
  };

  var mockStatus = function (rule) {
    var status = Number(rule.status);
    if (!isFinite(status) || status < 200 || status > 599) return 200;
    return status;
  };

  var mockBody = function (rule, status) {
    if (status === 204 || status === 304) return '';
    return rule.body === undefined || rule.body === null ? '' : String(rule.body);
  };

  var nativeFetch = window.fetch;
  if (nativeFetch) {
    window.fetch = function (input, init) {
      var id = nextNetworkId();
      var method = requestMethod(input, init);
      var url = requestUrl(input);
      var startedAt = Date.now();
      var started = now();
      var reqHeaders = requestHeaders(input, init);
      var reqBody = simplifyBody(init && init.body);
      var rule = findMock(method, url);

      if (rule) {
        var status = mockStatus(rule);
        var body = mockBody(rule, status);
        var contentType = rule.contentType || 'text/plain';
        var headers = { 'content-type': contentType };
        var mockResponse = new Response(status === 204 || status === 304 ? null : body, {
          status: status,
          statusText: rule.statusText || '',
          headers: headers,
        });
        sendNetwork({
          action: 'start',
          id: id,
          kind: 'fetch',
          method: method,
          url: url,
          startedAt: startedAt,
          requestHeaders: reqHeaders,
          requestBody: reqBody,
          mocked: true,
        });
        return new Promise(function (resolve) {
          setTimeout(
            function () {
              var endHeaders = headersToObject(mockResponse.headers);
              sendNetwork({
                action: 'end',
                id: id,
                status: mockResponse.status,
                statusText: mockResponse.statusText,
                duration: Math.round(now() - started),
                size: body.length,
                contentType: contentType,
                responseHeaders: endHeaders,
                bodyPreview: body.slice(0, 4096),
                mocked: true,
              });
              resolve(mockResponse);
            },
            Math.max(0, Number(rule.delayMs) || 0),
          );
        });
      }

      sendNetwork({
        action: 'start',
        id: id,
        kind: 'fetch',
        method: method,
        url: url,
        startedAt: startedAt,
        requestHeaders: reqHeaders,
        requestBody: reqBody,
      });

      var request;
      try {
        request = nativeFetch.apply(this, arguments);
      } catch (error) {
        sendNetwork({
          action: 'end',
          id: id,
          duration: Math.round(now() - started),
          error: serialize(
            (error && error.message) || error,
            0,
            [],
          ).preview,
        });
        throw error;
      }

      return request.then(
        function (response) {
          var duration = Math.round(now() - started);
          var contentType = '';
          var endHeaders = {};
          try {
            endHeaders = headersToObject(response.headers);
            contentType = (response.headers && response.headers.get('content-type')) || '';
          } catch (error) {}
          sendNetwork({
            action: 'end',
            id: id,
            status: response.status,
            statusText: response.statusText,
            duration: duration,
            size: responseSize(response.headers),
            contentType: contentType,
            responseHeaders: endHeaders,
          });
          responsePreview(response).then(function (preview) {
            if (preview) {
              sendNetwork({ action: 'body', id: id, bodyPreview: preview });
            }
          });
          return response;
        },
        function (error) {
          sendNetwork({
            action: 'end',
            id: id,
            duration: Math.round(now() - started),
            error: serialize(
              (error && error.message) || error,
              0,
              [],
            ).preview,
          });
          throw error;
        },
      );
    };
  }

  var NativeXHR = window.XMLHttpRequest;
  if (NativeXHR) {
    var nativeOpen = NativeXHR.prototype.open;
    var nativeSend = NativeXHR.prototype.send;
    var nativeSetRequestHeader = NativeXHR.prototype.setRequestHeader;

    NativeXHR.prototype.open = function (method, url) {
      this.__drpNetwork = {
        id: nextNetworkId(),
        method: String(method || 'GET').toUpperCase(),
        url: String(url || ''),
        startedAt: Date.now(),
        requestHeaders: {},
      };
      return nativeOpen.apply(this, arguments);
    };

    NativeXHR.prototype.setRequestHeader = function (name, value) {
      if (this.__drpNetwork) {
        this.__drpNetwork.requestHeaders[String(name)] = String(value);
      }
      return nativeSetRequestHeader.apply(this, arguments);
    };

    NativeXHR.prototype.send = function () {
      var xhr = this;
      var meta = xhr.__drpNetwork;
      var started = now();

      if (meta) {
        var bodyArg = arguments.length ? arguments[0] : undefined;
        meta.requestBody = simplifyBody(bodyArg);
        var rule = findMock(meta.method, meta.url);

        if (rule) {
          var status = mockStatus(rule);
          var body = mockBody(rule, status);
          var contentType = rule.contentType || 'text/plain';
          var responseHeaders = {
            'content-type': contentType,
            'content-length': String(body.length),
          };
          sendNetwork({
            action: 'start',
            id: meta.id,
            kind: 'xhr',
            method: meta.method,
            url: meta.url,
            startedAt: meta.startedAt,
            requestHeaders: meta.requestHeaders,
            requestBody: meta.requestBody,
            mocked: true,
          });
          window.setTimeout(
            function () {
              try {
                Object.defineProperty(xhr, 'readyState', {
                  configurable: true,
                  get: function () {
                    return 4;
                  },
                });
                Object.defineProperty(xhr, 'status', {
                  configurable: true,
                  get: function () {
                    return status;
                  },
                });
                Object.defineProperty(xhr, 'statusText', {
                  configurable: true,
                  get: function () {
                    return rule.statusText || '';
                  },
                });
                Object.defineProperty(xhr, 'responseText', {
                  configurable: true,
                  get: function () {
                    return body;
                  },
                });
                Object.defineProperty(xhr, 'response', {
                  configurable: true,
                  get: function () {
                    if (xhr.responseType === 'json') {
                      try {
                        return JSON.parse(body);
                      } catch (error) {
                        return null;
                      }
                    }
                    return body;
                  },
                });
                Object.defineProperty(xhr, 'getResponseHeader', {
                  configurable: true,
                  value: function (name) {
                    var key = String(name).toLowerCase();
                    for (var header in responseHeaders) {
                      if (header.toLowerCase() === key) return responseHeaders[header];
                    }
                    return null;
                  },
                });
                Object.defineProperty(xhr, 'getAllResponseHeaders', {
                  configurable: true,
                  value: function () {
                    return Object.keys(responseHeaders)
                      .map(function (key) {
                        return key + ': ' + responseHeaders[key];
                      })
                      .join('\r\n');
                  },
                });
              } catch (error) {}

              sendNetwork({
                action: 'end',
                id: meta.id,
                status: status,
                statusText: rule.statusText || '',
                duration: Math.round(now() - started),
                size: body.length,
                contentType: contentType,
                responseHeaders: responseHeaders,
                bodyPreview: body.slice(0, 4096),
                mocked: true,
              });

              try {
                xhr.dispatchEvent(new Event('readystatechange'));
                xhr.dispatchEvent(new ProgressEvent('load'));
                xhr.dispatchEvent(new ProgressEvent('loadend'));
              } catch (error) {}
            },
            Math.max(0, Number(rule.delayMs) || 0),
          );
          return;
        }

        sendNetwork({
          action: 'start',
          id: meta.id,
          kind: 'xhr',
          method: meta.method,
          url: meta.url,
          startedAt: meta.startedAt,
          requestHeaders: meta.requestHeaders,
          requestBody: meta.requestBody,
        });

        xhr.addEventListener('loadend', function () {
          var xhrStatus = xhr.status;
          var preview = null;
          var contentType = '';
          var endHeaders = {};
          try {
            contentType = xhr.getResponseHeader('content-type') || '';
            var rawHeaders = xhr.getAllResponseHeaders() || '';
            rawHeaders
              .trim()
              .split(/[\r\n]+/)
              .forEach(function (line) {
                var index = line.indexOf(':');
                if (index > 0) {
                  endHeaders[line.slice(0, index).trim()] = line
                    .slice(index + 1)
                    .trim();
                }
              });
          } catch (error) {}
          try {
            if (!xhr.responseType || xhr.responseType === 'text') {
              preview = xhr.responseText ? xhr.responseText.slice(0, 4096) : null;
            } else if (xhr.responseType === 'json' && xhr.response) {
              preview = JSON.stringify(xhr.response, null, 2).slice(0, 4096);
            }
          } catch (error) {}
          sendNetwork({
            action: 'end',
            id: meta.id,
            status: xhrStatus,
            statusText: xhr.statusText,
            duration: Math.round(now() - started),
            size: (function () {
              try {
                var length = xhr.getResponseHeader('content-length');
                var size = length ? Number(length) : NaN;
                return isFinite(size) ? size : null;
              } catch (error) {
                return null;
              }
            })(),
            contentType: contentType,
            responseHeaders: endHeaders,
            bodyPreview: preview || undefined,
            error:
              xhrStatus === 0
                ? 'Request failed, was blocked by CORS, or was aborted.'
                : undefined,
          });
        });
      }

      try {
        return nativeSend.apply(this, arguments);
      } catch (error) {
        if (meta) {
          sendNetwork({
            action: 'end',
            id: meta.id,
            duration: Math.round(now() - started),
            error: serialize((error && error.message) || error, 0, []).preview,
          });
        }
        throw error;
      }
    };
  }

  window.addEventListener('message', function (event) {
    if (event.source !== window.parent) return;
    var data = event.data;
    if (!data || data.source !== 'drp-host') return;

    if (data.type === 'mock') {
      mockRules = Array.isArray(data.rules) ? data.rules : [];
      return;
    }

    if (data.type === 'replay') {
      try {
        var init = {
          method: data.method || 'GET',
          headers: data.headers || {},
        };
        if (data.body !== undefined && data.body !== null && data.body !== '') {
          init.body = data.body;
        }
        var replay = window.fetch(data.url, init);
        if (replay && typeof replay.catch === 'function') {
          replay.catch(function (error) {
            send(
              'error',
              'Replay failed: ' + ((error && error.message) || String(error)),
            );
          });
        }
      } catch (error) {
        send('error', 'Replay failed: ' + ((error && error.message) || String(error)));
      }
      return;
    }

    if (data.type === 'evaluate') {
      var id = data.id;
      var finish = function (result) {
        var serialized = serialize(result, 0, []);
        send('eval-result', serialized.preview, {
          id: id,
          ok: true,
          args: [serialized],
        });
      };
      var fail = function (error) {
        send(
          'eval-result',
          String((error && error.message) || error),
          {
            id: id,
            ok: false,
            stack: error && error.stack,
          },
        );
      };
      try {
        var result = (0, eval)(data.expression);
        if (result && typeof result.then === 'function') {
          result.then(finish, fail);
        } else {
          finish(result);
        }
      } catch (error) {
        fail(error);
      }
    }
  });

  send('system', 'Preview connected. Console and network activity appear below.');
})();
