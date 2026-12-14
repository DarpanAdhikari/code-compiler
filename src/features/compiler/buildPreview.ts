import { escapeAttr, resolveProjectPath } from '../../lib/utils'
import type { ProjectFile } from '../workspace/types'

interface PreviewOptions {
  includeRuntime?: boolean
}

const RUNTIME_SCRIPT = `<script data-drp-runtime="true">
(function () {
  var send = function (type, message) {
    try {
      parent.postMessage({ source: 'drp-preview', type: type, message: message }, '*');
    } catch (error) {}
  };
  var sendNetwork = function (payload) {
    try {
      parent.postMessage({ source: 'drp-preview', type: 'network', network: payload }, '*');
    } catch (error) {}
  };
  var stringify = function (value) {
    try {
      if (typeof value === 'object' && value !== null) return JSON.stringify(value, null, 2);
      if (typeof value === 'undefined') return 'undefined';
      return String(value);
    } catch (error) {
      return String(value);
    }
  };
  ['log', 'info', 'warn', 'error'].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      var args = Array.prototype.slice.call(arguments).map(stringify);
      send(level, args.join(' '));
      if (original) original.apply(console, arguments);
    };
  });
  var originalClear = console.clear;
  console.clear = function () {
    send('clear', '');
    if (originalClear) originalClear.apply(console, arguments);
  };
  window.addEventListener('error', function (event) {
    send('error', event.message + (event.lineno ? ' at line ' + event.lineno + ':' + event.colno : ''));
  });
  window.addEventListener('unhandledrejection', function (event) {
    send('error', 'Unhandled promise rejection: ' + stringify(event.reason));
  });

  var networkId = 0;
  var nextNetworkId = function () {
    networkId += 1;
    return 'net-' + networkId + '-' + Date.now().toString(36);
  };
  var now = function () {
    return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
  };
  var requestUrl = function (input) {
    if (typeof input === 'string') return input;
    if (input && input.url) return input.url;
    try { return String(input); } catch (error) { return ''; }
  };
  var requestMethod = function (input, init) {
    if (init && init.method) return String(init.method).toUpperCase();
    if (input && input.method) return String(input.method).toUpperCase();
    return 'GET';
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
      var type = response.headers && response.headers.get ? (response.headers.get('content-type') || '') : '';
      if (type && !/(text|json|xml|javascript|html)/i.test(type)) return Promise.resolve(null);
      if (!response.body || typeof response.body.getReader !== 'function') return Promise.resolve(null);
      var reader = response.clone().body.getReader();
      var decoder = typeof TextDecoder !== 'undefined' ? new TextDecoder() : null;
      if (!decoder) return Promise.resolve(null);
      var text = '';
      var pump = function () {
        return reader.read().then(function (result) {
          if (result.done) return text;
          text += decoder.decode(result.value, { stream: true });
          if (text.length >= 4096) {
            try { reader.cancel(); } catch (error) {}
            return text.slice(0, 4096);
          }
          return pump();
        });
      };
      return pump().catch(function () { return null; });
    } catch (error) {
      return Promise.resolve(null);
    }
  };

  var nativeFetch = window.fetch;
  if (nativeFetch) {
    window.fetch = function (input, init) {
      var id = nextNetworkId();
      var method = requestMethod(input, init);
      var url = requestUrl(input);
      var startedAt = Date.now();
      var started = now();
      sendNetwork({ action: 'start', id: id, kind: 'fetch', method: method, url: url, startedAt: startedAt });
      var request;
      try {
        request = nativeFetch.apply(this, arguments);
      } catch (error) {
        sendNetwork({ action: 'end', id: id, duration: Math.round(now() - started), error: stringify(error && error.message ? error.message : error) });
        throw error;
      }
      return request.then(function (response) {
        var duration = Math.round(now() - started);
        var contentType = '';
        try { contentType = response.headers.get('content-type') || ''; } catch (error) {}
        sendNetwork({
          action: 'end',
          id: id,
          status: response.status,
          statusText: response.statusText,
          duration: duration,
          size: responseSize(response.headers),
          contentType: contentType
        });
        responsePreview(response).then(function (preview) {
          if (preview) {
            sendNetwork({ action: 'body', id: id, bodyPreview: preview });
          }
        });
        return response;
      }, function (error) {
        sendNetwork({
          action: 'end',
          id: id,
          duration: Math.round(now() - started),
          error: stringify(error && error.message ? error.message : error)
        });
        throw error;
      });
    };
  }

  var NativeXHR = window.XMLHttpRequest;
  if (NativeXHR) {
    var nativeOpen = NativeXHR.prototype.open;
    var nativeSend = NativeXHR.prototype.send;
    NativeXHR.prototype.open = function (method, url) {
      this.__drpNetwork = {
        id: nextNetworkId(),
        method: String(method || 'GET').toUpperCase(),
        url: String(url || ''),
        startedAt: Date.now()
      };
      return nativeOpen.apply(this, arguments);
    };
    NativeXHR.prototype.send = function () {
      var xhr = this;
      var meta = xhr.__drpNetwork;
      var started = now();
      if (meta) {
        sendNetwork({ action: 'start', id: meta.id, kind: 'xhr', method: meta.method, url: meta.url, startedAt: meta.startedAt });
        xhr.addEventListener('loadend', function () {
          var status = xhr.status;
          var preview = null;
          var contentType = '';
          try { contentType = xhr.getResponseHeader('content-type') || ''; } catch (error) {}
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
            status: status,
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
            bodyPreview: preview || undefined,
            error: status === 0 ? 'Request failed, was blocked by CORS, or was aborted.' : undefined
          });
        });
      }
      try {
        return nativeSend.apply(this, arguments);
      } catch (error) {
        if (meta) {
          sendNetwork({ action: 'end', id: meta.id, duration: Math.round(now() - started), error: stringify(error && error.message ? error.message : error) });
        }
        throw error;
      }
    };
  }

  send('system', 'Preview connected. Console and network activity appear below.');
})();
</script>`

function escapeScript(code: string) {
  return code.replace(/<\/script/gi, '<\\/script')
}

function toDataUrl(file: ProjectFile) {
  if (file.content.startsWith('data:')) return file.content
  if (file.language === 'svg') {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(file.content)}`
  }
  return null
}

function injectIntoHead(html: string, snippet: string) {
  if (/<head[^>]*>/i.test(html)) {
    return html.replace(/<head[^>]*>/i, (match) => `${match}\n${snippet}`)
  }
  if (/<html[^>]*>/i.test(html)) {
    return html.replace(/<html[^>]*>/i, (match) => `${match}\n<head>${snippet}</head>`)
  }
  return `<head>${snippet}</head>\n${html}`
}

function injectBeforeBodyClose(html: string, snippet: string) {
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `${snippet}\n</body>`)
  }
  return `${html}\n${snippet}`
}

function inlineCssAssets(css: string, filesByPath: Map<string, ProjectFile>, fromPath: string) {
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (match, quote, reference) => {
    const path = resolveProjectPath(reference, fromPath)
    const file = filesByPath.get(path)
    if (!file) return match
    const dataUrl = toDataUrl(file)
    return dataUrl ? `url("${dataUrl}")` : match
  })
}

export function buildPreviewHtml(files: ProjectFile[], options: PreviewOptions = {}) {
  const includeRuntime = options.includeRuntime !== false
  const filesByPath = new Map(files.map((file) => [file.path, file]))
  const htmlFile =
    filesByPath.get('index.html') ?? files.find((file) => file.language === 'html')

  if (!htmlFile) {
    return `<!DOCTYPE html><html><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#070b16;color:#94a3b8;font-family:system-ui,sans-serif}main{text-align:center;padding:32px}strong{display:block;margin-bottom:8px;color:#f8fafc;font-size:20px}</style></head><body><main><strong>No HTML file yet</strong><p>Create an index.html file to see the preview.</p></main></body></html>`
  }

  const htmlPath = htmlFile.path
  const referenced = new Set<string>()
  let html = htmlFile.content

  html = html.replace(
    /<link\b([^>]*?)href=["']([^"']+)["']([^>]*?)>/gi,
    (match, ...args) => {
      const reference = args[1]
      const path = resolveProjectPath(reference, htmlPath)
      const file = filesByPath.get(path)
      if (!file || file.language !== 'css') return match
      referenced.add(path)
      const css = inlineCssAssets(file.content, filesByPath, path)
      return `<style data-drp-file="${escapeAttr(path)}">${css}</style>`
    },
  )

  html = html.replace(
    /<script\b([^>]*?)src=["']([^"']+)["']([^>]*?)>\s*<\/script>/gi,
    (match, before, reference, after) => {
      const path = resolveProjectPath(reference, htmlPath)
      const file = filesByPath.get(path)
      if (!file || file.language !== 'js') return match
      referenced.add(path)
      const attributes = `${before}${after}`
        .replace(/\s*src=["'][^"']*["']/gi, '')
        .replace(/\s*type=["']module["']/gi, '')
      return `<script${attributes} data-drp-file="${escapeAttr(path)}">${escapeScript(file.content)}</script>`
    },
  )

  html = html.replace(
    /\b(src|href)=["']([^"']+)["']/gi,
    (match, attribute, reference) => {
      const path = resolveProjectPath(reference, htmlPath)
      const file = filesByPath.get(path)
      if (!file) return match
      const dataUrl = toDataUrl(file)
      return dataUrl ? `${attribute}="${dataUrl}"` : match
    },
  )

  const unreferencedCss = files
    .filter((file) => file.language === 'css' && !referenced.has(file.path))
    .map((file) => {
      const css = inlineCssAssets(file.content, filesByPath, file.path)
      return `<style data-drp-file="${escapeAttr(file.path)}">${css}</style>`
    })
    .join('\n')

  const unreferencedJs = files
    .filter((file) => file.language === 'js' && !referenced.has(file.path))
    .map(
      (file) =>
        `<script data-drp-file="${escapeAttr(file.path)}">${escapeScript(file.content)}</script>`,
    )
    .join('\n')

  if (!/<meta\b[^>]*name=["']viewport["']/i.test(html)) {
    html = injectIntoHead(
      html,
      '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    )
  }

  if (unreferencedCss) {
    html = injectIntoHead(html, unreferencedCss)
  }

  if (includeRuntime) {
    html = injectIntoHead(html, RUNTIME_SCRIPT)
  }

  if (unreferencedJs) {
    html = injectBeforeBodyClose(html, unreferencedJs)
  }

  if (!/<!doctype/i.test(html)) {
    html = `<!DOCTYPE html>\n${html}`
  }

  return html
}

export function buildStandaloneHtml(files: ProjectFile[]) {
  return buildPreviewHtml(files, { includeRuntime: false })
}
