// Simple client-side search for the pharmacies table

document.addEventListener('DOMContentLoaded', function () {
  const searchInputs = [
    document.getElementById('pharmacy-search'),
    document.getElementById('pharmacy-search-design-system')
  ].filter(Boolean);

  if (searchInputs.length === 0) return;

  const table = document.getElementById('pharmacies-table-data');
  if (!table) return;
  const rows = table.querySelectorAll('tbody tr');
  const resultsCaption = document.getElementById('pharmacies-results-caption') || document.getElementById('users-results-caption');
  const totalRows = rows.length;
  const totalResults = Number(resultsCaption?.dataset.totalResults || resultsCaption?.dataset.totalOrganisations || totalRows);
  const resultsStart = Number(resultsCaption?.dataset.resultsStart || (totalRows > 0 ? 1 : 0));
  const resultsEnd = Number(resultsCaption?.dataset.resultsEnd || totalRows);
  const resultsLabel = resultsCaption?.dataset.resultsLabel || 'pharmacies';
  const resultsRangeSeparator = resultsCaption?.dataset.resultsRangeSeparator || '-';
  const resultsContainer = resultsLabel === 'users' ? document.getElementById('users-table-results') : null;

  const updateResultsCaption = function (query) {
    if (!resultsCaption) return;

    const visibleRows = Array.from(rows).filter(row => row.style.display !== 'none').length;
    const hasQuery = Boolean(query && query.trim());
    const noResults = resultsLabel === 'users' && hasQuery && visibleRows === 0;

    if (resultsContainer) {
      resultsContainer.hidden = noResults;
    }

    if (noResults) {
      resultsCaption.textContent = 'No results found';
      return;
    }

    if (hasQuery) {
      const start = visibleRows > 0 ? (resultsLabel === 'users' ? resultsStart : 1) : 0;
      const end = visibleRows > 0 ? start + visibleRows - 1 : 0;
      resultsCaption.textContent = `Showing ${start} ${resultsRangeSeparator} ${end} of ${totalResults} ${resultsLabel}`;
      return;
    }

    resultsCaption.textContent = `Showing ${resultsStart} ${resultsRangeSeparator} ${resultsEnd} of ${totalResults} ${resultsLabel}`;
  };

  const filterRows = function (query) {
    rows.forEach(row => {
      const nameCell = row.querySelector('td');
      if (!nameCell) return;
      const name = nameCell.textContent.toLowerCase();
      row.style.display = name.includes(query) ? '' : 'none';
    });

    updateResultsCaption(query);
  };

  searchInputs.forEach(input => {
    input.addEventListener('input', function () {
      const query = this.value.trim().toLowerCase();

      searchInputs.forEach(otherInput => {
        if (otherInput !== this) {
          otherInput.value = this.value;
        }
      });

      filterRows(query);
    });
  });

  const initialValue = searchInputs.find(input => input.value && input.value.trim())?.value || '';
  if (initialValue) {
    searchInputs.forEach(input => {
      input.value = initialValue;
    });
    filterRows(initialValue.toLowerCase());
    return;
  }

  updateResultsCaption('');
});
