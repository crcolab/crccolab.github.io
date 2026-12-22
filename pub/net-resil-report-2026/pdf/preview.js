// Settings for the PDF.js viewer (../pdfjs/web/viewer.mjs), read once when it loads. The report is only
// downloaded when the reader clicks 下載 PDF. To update the report, replace the PDF file.
document.addEventListener('webviewerloaded', function () {
  var base = '/pub/net-resil-report-2026/';
  var js = base + 'pdfjs/';
  PDFViewerApplicationOptions.setAll({
    disablePreferences: true,
    defaultUrl: base + 'taiwan-internet-resilience-playbook.pdf',
    workerSrc: js + 'build/pdf.worker.min.mjs',
    rendererSrc: js + 'build/pdf.renderer.min.mjs',
    cMapUrl: js + 'web/cmaps/',
    imageResourcesPath: js + 'web/images/',
    wasmUrl: js + 'web/wasm/',
    // Fill the window: two pages side by side when it is wide, else one, with no margin around them.
    defaultZoomValue: 'page-width',
    spreadModeOnLoad: innerWidth >= 1200 && innerWidth > innerHeight ? 1 : 0,
    sidebarViewOnLoad: 0, // the outline starts closed
    localeProperties: { lang: 'zh-TW' },
    viewerCssTheme: 1, // light, like the map page
    externalLinkTarget: 2, // a new tab
    enableScripting: false,
    annotationEditorMode: -1, // no drawing or highlighting tools
  });
  // Keep this page's own title instead of the PDF's file name.
  PDFViewerApplication.setTitle = function () {};
  PDFViewerApplication.initializedPromise.then(function () {
    var viewer = PDFViewerApplication.pdfViewer;
    viewer.removePageBorders = true;
    viewer.viewer.classList.add('removePageBorders');
    // A link to a page (#page=70) carries no zoom, so set it before the first view.
    PDFViewerApplication.eventBus.on('pagesinit', function () {
      viewer.currentScaleValue = 'page-width';
    });
    // Landscape pages (the wide tables) are shown as wide as the portrait ones; at their own width
    // they would make the whole document scroll sideways.
    PDFViewerApplication.eventBus.on('pagesloaded', function () {
      var first = viewer.getPageView(0).viewport;
      for (var i = 0; i < viewer.pagesCount; i++) (function (view) {
        var fit = first.width / view.viewport.width;
        if (fit > 0.99) return;
        var size = view.viewport.rawDims;
        var turned = view.viewport.rotation % 180 !== 0;
        view.div.classList.add('crc-fit');
        view.div.style.setProperty('--fit', fit);
        view.div.style.setProperty('--page-w', (turned ? size.pageHeight : size.pageWidth) + 'px');
        view.div.style.setProperty('--page-h', (turned ? size.pageWidth : size.pageHeight) + 'px');
        // The width that "fit to width" measures.
        Object.defineProperty(view, 'width', { get: function () { return view.viewport.width * fit; } });
      })(viewer.getPageView(i));
    });
  });
});
