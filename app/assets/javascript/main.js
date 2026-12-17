// ES6 or Vanilla JavaScript
import {
  createAll,
  Table
} from 'nhsuk-frontend'

import { AddAnother } from './add-another.js'
import { Autocomplete } from './autocomplete.js'
import { CheckboxFilter } from './checkbox-filter.js'
import { CheckboxSelectAll } from './checkbox-select-all.js'
import { CheckboxSelectedCount } from './checkbox-selected-count.js'
import { RadiosFilter } from './radios-filter.js'
import './vaccine-site-filter.js'

// Initiate NHS.UK frontend components on page load
document.addEventListener('DOMContentLoaded', () => {
  createAll(Table)
  createAll(AddAnother)
  createAll(Autocomplete)
  createAll(CheckboxFilter)
  createAll(CheckboxSelectAll)
  createAll(CheckboxSelectedCount)
  createAll(RadiosFilter)
})


