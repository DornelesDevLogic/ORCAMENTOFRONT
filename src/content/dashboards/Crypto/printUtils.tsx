// printUtils.js
export const handlePrint = (contentRef) => {
    const printContent = contentRef.current;
    if (printContent) {
      const win = window.open('', '', 'width=600,height=600');
      if (win) {
        win.document.write('<html><head><title>Impressão</title>');
        win.document.write('<style>@media print { .no-print { display: none; } }</style>');
        win.document.write('</head><body>');
        win.document.write(printContent.innerHTML);
        win.document.write('</body></html>');
        win.document.close();
        win.print();
      }
    }
  };
  