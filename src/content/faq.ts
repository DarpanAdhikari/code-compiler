export interface FaqItem {
  question: string
  answer: string
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What is Drp Compiler?',
    answer:
      'Drp Compiler is a free online code compiler and frontend playground for HTML, CSS and JavaScript. It gives you a multi-file editor, live preview, console output, a network inspector, templates, Paste2Code conversion and zip export in one workspace.',
  },
  {
    question: 'Is Drp Compiler free to use?',
    answer:
      'Yes. Drp Compiler is free for personal and commercial projects. There is no account required to start coding, and your projects are saved locally in your browser.',
  },
  {
    question: 'Which programming languages can I run?',
    answer:
      'HTML, CSS and JavaScript run directly in your browser today. Python, C, C++, Java and other languages are planned for the Phase 2 runner integration. The workspace is already structured so a language runner can be added without changing the editor experience.',
  },
  {
    question: 'Can I upload my own files and assets?',
    answer:
      'Yes. You can create multiple files, import a folder, import a zip project, or open an HTML, CSS or JavaScript file. Images and SVG assets can be included in the project and are inlined into the preview.',
  },
  {
    question: 'How does the live preview work?',
    answer:
      'Drp Compiler builds a self-contained preview document from your project files and runs it inside a sandboxed iframe. CSS and JavaScript files referenced by your HTML are inlined automatically, the console captures logs and errors, and the network inspector tracks fetch and XHR requests made by the preview.',
  },
  {
    question: 'Can I test APIs in the preview?',
    answer:
      'Yes. The preview can call APIs with fetch or XMLHttpRequest, and the Network tab records each request with its method, URL, status, duration, size and a text response preview. Requests run from your browser inside a sandboxed iframe, so the API must allow cross-origin requests. Use public test endpoints and never put private keys in preview code.',
  },
  {
    question: 'Does Drp Compiler save my code?',
    answer:
      'Your current project is autosaved to local storage in your browser, so a refresh does not lose your work. Cloud accounts and shareable project links are planned for a later release.',
  },
  {
    question: 'Can I download my project?',
    answer:
      'Yes. You can download the full project as a zip file with all files preserved, or export a standalone HTML file. The zip export is useful for continuing work in your own editor or deploying a static site.',
  },
  {
    question: 'Is it safe to run code in Drp Compiler?',
    answer:
      'HTML, CSS and JavaScript previews run inside a sandboxed iframe, and the code stays in your browser. API requests go directly from your browser to the endpoint you call, so the endpoint must allow cross-origin requests. Do not paste passwords, API keys or other secrets into any online editor. Future multi-language execution will send only the code you choose to run to a runner service.',
  },
  {
    question: 'Does Drp Compiler work on mobile?',
    answer:
      'Yes. The workspace has a mobile layout with switches for code, preview, console and network. The full desktop workspace is still the best experience for larger projects, while the responsive preview helps you test mobile layouts.',
  },
  {
    question: 'Can I use Drp Compiler for client projects?',
    answer:
      'Yes. You can use the editor and templates for client work, then export the project. Review the license and attribution requirements before redistributing the Drp Compiler platform itself.',
  },
  {
    question: 'How is Drp Compiler different from CodePen or JSFiddle?',
    answer:
      'Drp Compiler focuses on a complete multi-file project workspace rather than social code snippets. It includes a file explorer, responsive preview, console, network inspector, Paste2Code, templates, local autosave, zip import and export, and a clean DRP-branded interface.',
  },
  {
    question: 'Who built Drp Compiler?',
    answer:
      'Drp Compiler is built and maintained by Darpan Adhikari, a software developer working across web, app and Python projects. You can find the project on GitHub and follow updates on darpanadhikari.com.np.',
  },
]
