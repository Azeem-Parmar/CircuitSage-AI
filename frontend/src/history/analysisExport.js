
const escapeCSV = (value) => {
  const text = String(value ?? 'N/A');
  return `"${text.replace(/"/g, '""')}"`;
};

const formatDate = (date) => {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? 'N/A'
    : parsed.toLocaleString();
};

const getValue = (value) => {
  if (value === null || value === undefined) return 'N/A';

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
};

export function exportHistoryCSV(records) {
  if (!Array.isArray(records) || records.length === 0) {
    return false;
  }

  const inputKeys = [
    ...new Set(
      records.flatMap((record) =>
        Object.keys(record.inputs || {})
      )
    )
  ];

  const resultKeys = [
    ...new Set(
      records.flatMap((record) =>
        Object.keys(record.results || {})
      )
    )
  ];

  const columns = [
    'Analysis ID',
    'Type',
    'Title',
    'Date',
    ...inputKeys.map((key) => `Input: ${key}`),
    ...resultKeys.map((key) => `Result: ${key}`)
  ];

  const rows = records.map((record) => {
    const inputs = record.inputs || {};
    const results = record.results || {};

    return [
      record.id ?? '',
      record.type || 'DC',
      record.title || 'Untitled Analysis',
      formatDate(record.createdAt),
      ...inputKeys.map((key) => getValue(inputs[key])),
      ...resultKeys.map((key) => getValue(results[key]))
    ];
  });

  const csv = [
    columns.map(escapeCSV).join(','),
    ...rows.map((row) =>
      row.map(escapeCSV).join(',')
    )
  ].join('\n');

  const blob = new Blob(['\uFEFF', csv], {
    type: 'text/csv;charset=utf-8;'
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `circuitsage-analysis-history-${Date.now()}.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return true;
}

export function exportHistoryPDF(records) {
  if (!Array.isArray(records) || records.length === 0) {
    return false;
  }

  const escapeHTML = (value) =>
    getValue(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);

  const reportRows = records.map((record, index) => {
    const inputs = Object.entries(record.inputs || {});
    const results = Object.entries(record.results || {});

    return `
      <section class="analysis">
        <div class="analysis-heading">
          <div>
            <span class="type">
              ${escapeHTML(record.type || 'DC')} ANALYSIS
            </span>
            <h2>${escapeHTML(record.title || 'Untitled Analysis')}</h2>
            <p>${escapeHTML(formatDate(record.createdAt))}</p>
          </div>
          <span class="number">#${index + 1}</span>
        </div>

        <div class="columns">
          <div>
            <h3>Input Parameters</h3>
            ${
              inputs.length
                ? inputs.map(([key, value]) => `
                    <div class="item">
                      <span>${escapeHTML(key)}</span>
                      <strong>${escapeHTML(value)}</strong>
                    </div>
                  `).join('')
                : '<p class="empty">No input parameters recorded.</p>'
            }
          </div>

          <div>
            <h3>Calculated Results</h3>
            ${
              results.length
                ? results.map(([key, value]) => `
                    <div class="item">
                      <span>${escapeHTML(key)}</span>
                      <strong>${escapeHTML(value)}</strong>
                    </div>
                  `).join('')
                : '<p class="empty">No results recorded.</p>'
            }
          </div>
        </div>
      </section>
    `;
  }).join('');

  const dcCount = records.filter(
    (record) => (record.type || 'DC') === 'DC'
  ).length;

  const acCount = records.filter(
    (record) => record.type === 'AC'
  ).length;

  const report = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>CircuitSage AI - Analysis Report</title>

      <style>
        * {
          box-sizing: border-box;
        }

        body {
          font-family: Arial, sans-serif;
          color: #172033;
          margin: 0;
          padding: 35px;
          background: #f4f6fb;
        }

        header {
          background: #101a30;
          color: white;
          padding: 28px;
          border-radius: 12px;
          margin-bottom: 25px;
        }

        header h1 {
          margin: 0 0 8px;
          font-size: 27px;
        }

        header p {
          color: #cbd5e1;
          margin: 0;
        }

        .summary {
          display: flex;
          gap: 15px;
          margin-bottom: 25px;
        }

        .stat {
          flex: 1;
          background: white;
          padding: 18px;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
        }

        .stat strong {
          display: block;
          font-size: 24px;
          margin-top: 6px;
        }

        .analysis {
          background: white;
          padding: 22px;
          margin-bottom: 18px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          break-inside: avoid;
        }

        .analysis-heading {
          display: flex;
          justify-content: space-between;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 14px;
        }

        .analysis-heading h2 {
          margin: 7px 0;
        }

        .analysis-heading p {
          color: #64748b;
          font-size: 12px;
        }

        .type {
          color: #2563eb;
          font-size: 11px;
          font-weight: bold;
        }

        .number {
          color: #64748b;
        }

        .columns {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 25px;
          margin-top: 15px;
        }

        h3 {
          font-size: 14px;
        }

        .item {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 8px 0;
          border-bottom: 1px solid #edf0f5;
          font-size: 12px;
        }

        .item span {
          color: #64748b;
        }

        .item strong {
          text-align: right;
          overflow-wrap: anywhere;
        }

        .empty {
          color: #64748b;
          font-size: 12px;
        }

        footer {
          text-align: center;
          color: #64748b;
          font-size: 11px;
          margin-top: 30px;
        }

        @media print {
          body {
            background: white;
            padding: 0;
          }

          header {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .analysis {
            break-inside: avoid;
          }
        }

        @media (max-width: 650px) {
          .columns {
            grid-template-columns: 1fr;
          }

          .summary {
            flex-direction: column;
          }

          body {
            padding: 15px;
          }
        }
      </style>
    </head>

    <body>
      <header>
        <h1>CircuitSage AI</h1>
        <p>
          Engineering Intelligence Workspace ·
          Analysis History Report
        </p>
      </header>

      <div class="summary">
        <div class="stat">
          Total Analyses
          <strong>${records.length}</strong>
        </div>

        <div class="stat">
          DC Analyses
          <strong>${dcCount}</strong>
        </div>

        <div class="stat">
          AC Analyses
          <strong>${acCount}</strong>
        </div>
      </div>

      ${reportRows}

      <footer>
        Generated by CircuitSage AI ·
        ${escapeHTML(new Date().toLocaleString())}
      </footer>

      <script>
        window.onload = () => window.print();
      </script>
    </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');

  if (!printWindow) {
    return false;
  }

  printWindow.document.open();
  printWindow.document.write(report);
  printWindow.document.close();

  return true;
}
