const sessionDataDefaults = require('../data/session-data-defaults')
const { randomItem } = require('../lib/utils/random-item')

const SIGN_IN_USERS = [
  {
    id: '2387441662601',
    name: 'Jane Smith',
    email: 'jane.smith@nhs.net',
    orgId: 'RW3',
    role: 'Lead administrator',
    orgDescription: 'NHS Trust (RW3)'
  },
  {
    id: '16346346361',
    name: 'Henry Blue',
    email: 'henry.blue@nhs.net',
    orgId: 'RV3',
    role: 'Lead administrator',
    orgDescription: 'new NHS Trust (RV3) — no existing data'
  },
  {
    id: '3283602393037',
    name: 'Graham Wallace',
    email: 'graham.wallace@nhs.net',
    orgId: 'RWP',
    role: 'Recorder',
    orgDescription: '21 NHS Trusts (including RWP, RXX, RAP)'
  },
  {
    id: '2058253531',
    name: 'Phoebe Black',
    email: 'phoebe.black@nhs.net',
    orgId: 'RWP',
    role: 'Lead administrator / administrator',
    orgDescription: 'multiple NHS Trusts (RWP, RXX)'
  },
  {
    id: '9847489647892',
    name: 'Paulina Sloan',
    email: 'paulina.sloan@nhs.net',
    orgId: 'P0191N',
    role: 'Group administrator',
    orgDescription: 'P.W. Pharmacies chain (P0191N)'
  },
  {
    id: '6424325235325',
    name: 'Amanda White',
    email: 'amanda.white@nhs.net',
    orgId: 'P15951',
    role: 'Group administrator',
    orgDescription: 'MediCare Health chain (P15951)'
  },
  {
    id: '6015872204914',
    name: 'Farah Iqbal',
    email: 'farah.iqbal@nhs.net',
    orgId: 'P15951',
    role: 'Group administrator',
    orgDescription: 'MediCare Health chain (P15951), no pre-loaded data'
  },
  {
    id: '46436346',
    name: 'Jeremy Blue',
    email: 'jeremy.blue@nhs.net',
    orgId: 'FA424',
    role: 'Lead administrator',
    orgDescription: 'Pickfords Pharmacy (FA424)'
  },
  {
    id: '7863542190631',
    name: 'Tara Mills',
    email: 'tara.mills@nhs.net',
    orgId: 'FA424',
    role: 'Lead administrator',
    orgDescription: 'Pickfords Pharmacy (FA424)'
  },
  {
    id: '1394978032564',
    name: 'Ocean Merritt',
    email: 'ocean.merritt@nhs.net',
    orgId: 'FS2847',
    role: 'Recorder',
    orgDescription: 'pharmacy (FS2847)'
  },
  {
    id: '8215736940128',
    name: 'Priya Nolan',
    email: 'priya.nolan@nhs.net',
    orgId: 'FR4V56',
    role: 'Recorder',
    orgDescription: 'pharmacy with appointments interface (FR4V56)'
  },
  {
    id: '5960938237423',
    name: 'Kaisley Wells',
    email: 'kaisley.wells@nhs.net',
    orgId: 'RFF',
    role: 'Lead administrator',
    orgDescription: 'NHS Trust with all vaccines enabled (RFF)'
  },
  {
    id: '636436353252',
    name: 'Jason White',
    email: 'jason.white@nhs.net',
    orgId: 'Y56',
    role: 'Regions interface user',
    orgDescription: 'region (Y56)'
  },
  {
    id: '66435353634',
    name: 'Sally Green',
    email: 'sally.green@nhs.net',
    orgId: null,
    role: 'Support admin',
    orgDescription: 'system-wide support admin'
  },
  {
    id: '633464144',
    name: 'Jeremy Blue (Holborn)',
    email: 'jeremy13.blue@nhs.net',
    orgId: 'FT81513',
    role: 'Lead administrator',
    orgDescription: 'Holborn Pharmacy (FT81513) — MMR and London flu only'
  }
]

const listOfFirstNames = ['Susana', 'Steven', 'Aleah', 'Kaylen', 'Stephan', 'Donavon', 'Emely', 'Kailee', 'Brooks', 'Brenton', 'Miles', 'Emanuel', 'Jedidiah', 'Glenn', 'Jude', 'Ivory', 'Austen', 'Alyson', 'Jaime', 'Jordin', 'Chad', 'Janay', 'Tahj', 'Reginald', 'Enoch', 'Amiyah', 'Benito', 'April', 'Joelle', 'Brant']
const listOfLastNames = ['Ross', 'Friedman', 'Switzer', 'Devore', 'Dominguez', 'Kohn', 'Moreau', 'Farrar', 'Hogue', 'Goldsmith', 'Wilkins', 'Cornwell', 'Wimberly', 'Messer', 'Woods', 'Forrest', 'Aiello', 'Kuykendall', 'Trout', 'Bigelow', 'Moreland', 'Lentz', 'Hurst', 'Quinonez', 'Pak', 'McNally', 'Longo', 'Hunt', 'Villa', 'Breaux']

module.exports = (router) => {

  // ----------------------------------------------------------------
  // Shared helper functions
  // ----------------------------------------------------------------

  function resetSession(req) {
    req.session.data = JSON.parse(JSON.stringify(sessionDataDefaults))
  }

  function getSelectedProductsByVaccine(selectedProductValues) {
    const productsByVaccine = {}
    const productValueDelimiter = '__product__'

    for (const selectedValue of selectedProductValues || []) {
      const delimiterIndex = selectedValue.indexOf(productValueDelimiter)
      if (delimiterIndex === -1) continue

      const vaccineName = selectedValue.slice(0, delimiterIndex)
      const productName = selectedValue.slice(delimiterIndex + productValueDelimiter.length)
      if (!vaccineName || !productName) continue

      productsByVaccine[vaccineName] ||= []
      if (!productsByVaccine[vaccineName].includes(productName)) {
        productsByVaccine[vaccineName].push(productName)
      }
    }

    return productsByVaccine
  }

  function buildCustomConfigViewModel(customConfig = {}) {
    const selectedUser = SIGN_IN_USERS.find(user => user.id === customConfig.userId) || null
    const selectedProductsByVaccine = getSelectedProductsByVaccine(customConfig.vaccineProducts || [])
    const selectedVaccines = (customConfig.vaccines || []).filter(vaccineName =>
      vaccineName && vaccineName !== '_unchecked' && vaccineName !== '__allVaccines'
    )
    const vaccineProductSelections = selectedVaccines.map(vaccineName => ({
      vaccineName,
      productNames: selectedProductsByVaccine[vaccineName] || []
    }))

    return {
      customConfig,
      selectedUser,
      vaccineProductSelections
    }
  }

  function getAvailableVaccines(data) {
    const currentVaccines = data && data.vaccines
    const hasCatalogueShape = Array.isArray(currentVaccines) && currentVaccines.every(vaccine =>
      vaccine && typeof vaccine === 'object' && typeof vaccine.name === 'string'
    )

    if (hasCatalogueShape) {
      return currentVaccines
    }

    const fallbackVaccines = JSON.parse(JSON.stringify(sessionDataDefaults.vaccines || []))

    if (data) {
      data.vaccines = fallbackVaccines
    }

    return fallbackVaccines
  }

  function setupBatchesForOrg(data, orgId) {
    const org = data.organisations.find(o => o.id === orgId)
    if (!org) return

    const siteId = org.sites && org.sites.length > 0 ? org.sites[0].id : null
    const millisecondsPerDay = 86400000
    const dateNow = new Date()

    org.vaccines = org.vaccines || []

    for (const vaccine of data.vaccines) {
      const existing = org.vaccines.find(v => v.name === vaccine.name)
      if (existing) {
        existing.status = 'enabled'
      } else {
        org.vaccines.push({ name: vaccine.name, status: 'enabled' })
      }

      for (const product of vaccine.products) {
        const numberOfBatches = 1 + Math.floor(Math.random() * 40)
        const batches = []
        for (let i = 0; i < numberOfBatches; i++) {
          batches.push({
            id: Math.floor(Math.random() * 10000000).toString(),
            batchNumber: 'AB' + Math.floor(Math.random() * 1000000).toString(),
            expiryDate: new Date(dateNow.getTime() + Math.random() * 100 * millisecondsPerDay).toISOString()
          })
        }

        const existingStock = data.vaccineStock.find(item =>
          item.vaccine === vaccine.name &&
          item.vaccineProduct === product.name &&
          item.siteId === siteId &&
          item.organisationId === orgId
        )
        if (existingStock) {
          existingStock.batches.push(...batches)
        } else {
          data.vaccineStock.push({
            id: Math.floor(Math.random() * 10000000).toString(),
            vaccine: vaccine.name,
            vaccineProduct: product.name,
            organisationId: orgId,
            siteId: siteId,
            batches: batches
          })
        }
      }
    }
  }

  function setupBatchesForOrgVaccines(data, orgId, enabledVaccineNames, batchesPerProduct, selectedProductsByVaccine) {
    const org = data.organisations.find(o => o.id === orgId)
    if (!org) return

    const siteId = org.sites && org.sites.length > 0 ? org.sites[0].id : null
    const millisecondsPerDay = 86400000
    const dateNow = new Date()

    org.vaccines = data.vaccines.map(v => ({
      name: v.name,
      status: enabledVaccineNames.includes(v.name) ? 'enabled' : 'disabled'
    }))

    for (const vaccine of data.vaccines) {
      if (!enabledVaccineNames.includes(vaccine.name)) continue

      const selectedProducts = selectedProductsByVaccine
        ? selectedProductsByVaccine[vaccine.name]
        : null
      const matchedProducts = selectedProducts && selectedProducts.length > 0
        ? vaccine.products.filter(product => selectedProducts.includes(product.name))
        : vaccine.products
      const productsToAdd = matchedProducts.length > 0 ? matchedProducts : vaccine.products

      for (const product of productsToAdd) {
        const numberOfBatches = Number.isInteger(batchesPerProduct)
          ? batchesPerProduct
          : 1 + Math.floor(Math.random() * 40)
        const batches = []
        for (let i = 0; i < numberOfBatches; i++) {
          batches.push({
            id: Math.floor(Math.random() * 10000000).toString(),
            batchNumber: 'AB' + Math.floor(Math.random() * 1000000).toString(),
            expiryDate: new Date(dateNow.getTime() + Math.random() * 100 * millisecondsPerDay).toISOString()
          })
        }

        const existingStock = data.vaccineStock.find(item =>
          item.vaccine === vaccine.name &&
          item.vaccineProduct === product.name &&
          item.siteId === siteId &&
          item.organisationId === orgId
        )
        if (existingStock) {
          existingStock.batches.push(...batches)
        } else {
          data.vaccineStock.push({
            id: Math.floor(Math.random() * 10000000).toString(),
            vaccine: vaccine.name,
            vaccineProduct: product.name,
            organisationId: orgId,
            siteId: siteId,
            batches: batches
          })
        }
      }
    }
  }

  function createRandomUser(data, orgId, permissionLevel, vaccinator) {
    const firstName = randomItem(listOfFirstNames)
    const lastName = randomItem(listOfLastNames)
    data.users.push({
      id: Math.floor(Math.random() * 10000000).toString(),
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(Math.random() * 10)}@nhs.net`,
      organisations: [{
        id: orgId,
        permissionLevel,
        status: 'Active',
        vaccinator: (typeof vaccinator === 'boolean') ? vaccinator : randomItem([true, true, false])
      }],
      firstName,
      lastName
    })
  }

  function addRandomUsers(data, orgId, countOrPermissionCounts) {
    const permissionLevels = ['Recorder', 'Administrator', 'Lead administrator']

    if (countOrPermissionCounts && typeof countOrPermissionCounts === 'object' && countOrPermissionCounts.counts) {
      const permissionCounts = countOrPermissionCounts.counts
      const vaccinatorCounts = countOrPermissionCounts.vaccinatorCounts || {}

      for (const permissionLevel of permissionLevels) {
        const count = parseInt(permissionCounts[permissionLevel], 10) || 0
        const vaccinatorCount = Math.min(parseInt(vaccinatorCounts[permissionLevel], 10) || 0, count)
        const nonVaccinatorCount = Math.max(count - vaccinatorCount, 0)

        for (let i = 0; i < vaccinatorCount; i++) {
          createRandomUser(data, orgId, permissionLevel, true)
        }

        for (let i = 0; i < nonVaccinatorCount; i++) {
          createRandomUser(data, orgId, permissionLevel, false)
        }
      }
      return
    }

    if (countOrPermissionCounts && typeof countOrPermissionCounts === 'object') {
      for (const permissionLevel of permissionLevels) {
        const count = parseInt(countOrPermissionCounts[permissionLevel], 10) || 0
        for (let i = 0; i < count; i++) {
          createRandomUser(data, orgId, permissionLevel)
        }
      }
      return
    }

    const count = parseInt(countOrPermissionCounts, 10) || 0
    for (let i = 0; i < count; i++) {
      createRandomUser(data, orgId, randomItem(permissionLevels))
    }
  }

  function addRandomVaccinations(data, orgId, count) {
    const org = data.organisations.find(o => o.id === orgId)
    if (!org) return

    const siteIds = org.sites && org.sites.length > 0 ? org.sites.map(s => s.id) : [orgId]
    const orgVaccines = (org.vaccines || []).filter(v => v.status === 'enabled')
    const vaccinators = data.users.filter(u =>
      (u.organisations || []).some(userOrg => userOrg.id === orgId && userOrg.vaccinator)
    )
    const dateNow = new Date()

    for (let i = 0; i < count; i++) {
      const randomVaccine = randomItem(orgVaccines)
      if (!randomVaccine) continue

      const stockForVaccine = data.vaccineStock.filter(s =>
        s.vaccine === randomVaccine.name && s.organisationId === orgId
      )
      if (!stockForVaccine.length) continue

      const randomStock = randomItem(stockForVaccine)
      const randomBatch = randomItem(randomStock.batches)
      const vaccinator = vaccinators.length > 0 ? randomItem(vaccinators) : null

      data.vaccinationsRecorded.push({
        id: Math.floor(Math.random() * 10000000).toString(),
        organisationId: orgId,
        siteId: randomItem(siteIds),
        date: {
          day: dateNow.getDate().toString(),
          month: (dateNow.getMonth() + 1).toString(),
          year: dateNow.getFullYear().toString()
        },
        vaccine: randomVaccine.name,
        vaccineProduct: randomStock.vaccineProduct,
        patient: {
          name: `${randomItem(listOfFirstNames)} ${randomItem(listOfLastNames)}`,
          nhsNumber: '9' + (100000000 + Math.floor(Math.random() * 900000000)).toString()
        },
        batchNumber: randomBatch ? randomBatch.batchNumber : '',
        batchExpiryDate: '2025-01-05',
        vaccinatorId: vaccinator ? vaccinator.id : null,
        eligibility: ['Pregnant'],
        pregnancyDueDate: { day: '04', month: '02', year: '2025' },
        consent: 'Patient',
        injectionSite: 'Left arm',
        notes: '',
        editable: true
      })
    }
  }

  function ensureUserExistsForScenario(data, scenarioUser) {
    if (!scenarioUser) return

    const permissionLevel = scenarioUser.role === 'Recorder'
      ? 'Recorder'
      : (scenarioUser.role === 'Group administrator' ? 'Group administrator' : 'Lead administrator')

    const existing = data.users.find(user => user.id === scenarioUser.id)

    if (existing) {
      // Existing users may not already have an organisation entry for this scenario's org
      if (scenarioUser.orgId) {
        existing.organisations = existing.organisations || []
        const existingOrgSetting = existing.organisations.find(org => org.id === scenarioUser.orgId)

        if (existingOrgSetting) {
          existingOrgSetting.vaccinator = true
          existingOrgSetting.status = 'Active'
        } else {
          existing.organisations.push({
            id: scenarioUser.orgId,
            permissionLevel,
            status: 'Active',
            vaccinator: true
          })
        }
      }
      return
    }

    data.users.push({
      id: scenarioUser.id,
      email: scenarioUser.email,
      organisations: scenarioUser.orgId
        ? [{
            id: scenarioUser.orgId,
            permissionLevel,
            status: 'Active',
            vaccinator: true
          }]
        : undefined,
      firstName: (scenarioUser.name || '').split(' ')[0] || 'User',
      lastName: (scenarioUser.name || '').split(' ').slice(1).join(' ') || 'Scenario'
    })
  }

  function setAppointmentsInterfaceForUserOrganisations(data, userId, isEnabled) {
    const user = data.users.find(item => item.id === userId)
    if (!user || !Array.isArray(user.organisations)) return

    for (const userOrganisation of user.organisations) {
      const organisation = data.organisations.find(item => item.id === userOrganisation.id)
      if (!organisation) continue

      organisation.appointmentsInterfaceEnabled = isEnabled
    }
  }

  function getDefaultLandingPath(data, organisationId) {
    const organisation = (data.organisations || []).find(item => item.id === organisationId)

    if (!organisation) {
      return '/home'
    }

    if (organisation.type === 'Region') {
      return '/regions'
    }

    if (organisation.type !== 'Pharmacy HQ' && organisation.appointmentsInterfaceEnabled !== false) {
      return '/appointments'
    }

    if (organisation.type !== 'Pharmacy HQ') {
      return '/record-vaccinations'
    }

    return '/home'
  }

  // ----------------------------------------------------------------
  // Reset data
  // ----------------------------------------------------------------

  router.post('/prototype-admin/reset-data', (req, res) => {
    req.session.data = {}
    res.redirect('/')
  })

  // ----------------------------------------------------------------
  // Quick access: apply a scenario then jump to a target page
  // ----------------------------------------------------------------

  router.get('/prototype-setup/quick-access/:scenario', (req, res) => {
    const { scenario } = req.params
    const requestedNext = req.query.next
    const nextPath = (typeof requestedNext === 'string' && requestedNext.startsWith('/'))
      ? requestedNext
      : '/home'

    resetSession(req)
    const data = req.session.data

    if (scenario === 'pharmacy') {
      data.currentUserId = '46436346'
      data.currentOrganisationId = 'FA424'
      setupBatchesForOrg(data, 'FA424')
      addRandomUsers(data, 'FA424', 10)
      addRandomVaccinations(data, 'FA424', 30)
    } else if (scenario === 'regions') {
      data.currentUserId = '636436353252'
      data.currentOrganisationId = 'Y56'
    } else if (scenario === 'support') {
      data.currentUserId = '66435353634'
      data.currentOrganisationId = null
    } else if (scenario === 'gp') {
      data.currentUserId = '12345678'
      data.currentOrganisationId = 'FA425' 
      setupBatchesForOrg(data, 'FA425')
      addRandomVaccinations(data, 'FA425', 30)
      } else if (scenario === 'clinics') {
      data.currentUserId = '12345678'
      data.currentOrganisationId = 'FA425'
      data.status = 'insession'
      data.scenario = 'clinics'
      setupBatchesForOrg(data, 'FA425')
      addRandomVaccinations(data, 'FA425', 30)
    } else {
      res.redirect('/')
      return
    }

    res.redirect(nextPath)
  })

  // ----------------------------------------------------------------
  // Preset: NHS Trust Lead Admin (Jane Smith, RW3)
  // ----------------------------------------------------------------

  router.get('/prototype-setup/preset/trust-lead-admin', (req, res) => {
    resetSession(req)
    const data = req.session.data
    data.currentUserId = '2387441662601'
    data.currentOrganisationId = 'RW3'
    setAppointmentsInterfaceForUserOrganisations(data, data.currentUserId, false)
    setupBatchesForOrg(data, 'RW3')
    addRandomUsers(data, 'RW3', 2)
    addRandomVaccinations(data, 'RW3', 2)
    res.redirect(getDefaultLandingPath(data, data.currentOrganisationId))
  })

  // ----------------------------------------------------------------
  // Preset: Pharmacy Lead Admin (Jeremy Blue, FA424)
  // ----------------------------------------------------------------

  router.get('/prototype-setup/preset/pharmacy-lead-admin', (req, res) => {
    resetSession(req)
    const data = req.session.data
    data.currentUserId = '46436346'
    data.currentOrganisationId = 'FA424'
    setAppointmentsInterfaceForUserOrganisations(data, data.currentUserId, false)
    setupBatchesForOrgVaccines(data, 'FA424', ['RSV', 'COVID-19', 'flu'])
    addRandomUsers(data, 'FA424', 10)
    addRandomVaccinations(data, 'FA424', 30)
    res.redirect(getDefaultLandingPath(data, data.currentOrganisationId))
  })

  // ----------------------------------------------------------------
  // Preset: Pharmacy Lead Admin with claims and appointments (Tara Mills, FA424)
  // ----------------------------------------------------------------

  router.get('/prototype-setup/preset/pharmacy-lead-admin-claims', (req, res) => {
    resetSession(req)
    const data = req.session.data
    data.currentUserId = '7863542190631'
    data.currentOrganisationId = 'FA424'
    data.showClaimsLink = true
    setAppointmentsInterfaceForUserOrganisations(data, data.currentUserId, true)
    setupBatchesForOrg(data, 'FA424')
    addRandomUsers(data, 'FA424', 10)
    addRandomVaccinations(data, 'FA424', 30)
    res.redirect(getDefaultLandingPath(data, data.currentOrganisationId))
  })

  // ----------------------------------------------------------------
  // Preset: Pharmacy Group Admin, small chain (Paulina Sloan, P0191N)
  // ----------------------------------------------------------------

  router.get('/prototype-setup/preset/pharmacy-group-admin-small', (req, res) => {
    resetSession(req)
    const data = req.session.data
    data.currentUserId = '9847489647892'
    data.currentOrganisationId = 'P0191N'
    setAppointmentsInterfaceForUserOrganisations(data, data.currentUserId, false)
    setupBatchesForOrg(data, 'P0191N')
    addRandomUsers(data, 'FA424', 16)
    res.redirect(getDefaultLandingPath(data, data.currentOrganisationId))
  })

  // ----------------------------------------------------------------
  // Preset: Recorder, multiple NHS Trusts (Graham Wallace, RWP)
  // ----------------------------------------------------------------

  router.get('/prototype-setup/preset/recorder-multi-trust', (req, res) => {
    resetSession(req)
    const data = req.session.data
    data.currentUserId = '3283602393037'
    data.email = 'graham.wallace@nhs.net'
    setAppointmentsInterfaceForUserOrganisations(data, data.currentUserId, false)
    setupBatchesForOrg(data, 'RWP')
    addRandomVaccinations(data, 'RWP', 20)
    res.redirect('/auth/select-organisation')
  })

  // ----------------------------------------------------------------
  // Preset: Trust Lead Admin, no vaccines set up (Henry Blue, RV3)
  // ----------------------------------------------------------------

  router.get('/prototype-setup/preset/trust-lead-admin-no-vaccines', (req, res) => {
    resetSession(req)
    const data = req.session.data
    data.currentUserId = '16346346361'
    data.currentOrganisationId = 'RV3'
    setAppointmentsInterfaceForUserOrganisations(data, data.currentUserId, false)
    res.redirect(getDefaultLandingPath(data, data.currentOrganisationId))
  })

  // ----------------------------------------------------------------
  // Preset: Administrator at 2 NHS Trusts (Phoebe Black, RWP)
  // ----------------------------------------------------------------

  router.get('/prototype-setup/preset/admin-two-trusts', (req, res) => {
    resetSession(req)
    const data = req.session.data
    data.currentUserId = '2058253531'
    data.email = 'phoebe.black@nhs.net'
    setAppointmentsInterfaceForUserOrganisations(data, data.currentUserId, false)
    setupBatchesForOrg(data, 'RWP')
    addRandomUsers(data, 'RWP', 10)
    addRandomVaccinations(data, 'RWP', 20)
    res.redirect('/auth/select-organisation')
  })

  // ----------------------------------------------------------------
  // Preset: Pharmacy Group Admin, large chain (Amanda White, P15951)
  // ----------------------------------------------------------------

  router.get('/prototype-setup/preset/pharmacy-group-admin-large', (req, res) => {
    resetSession(req)
    const data = req.session.data
    data.currentUserId = '6424325235325'
    data.currentOrganisationId = 'P15951'
    setAppointmentsInterfaceForUserOrganisations(data, data.currentUserId, false)
    setupBatchesForOrg(data, 'P15951')
    res.redirect(getDefaultLandingPath(data, data.currentOrganisationId))
  })

  // ----------------------------------------------------------------
  // Preset: Pharmacy HQ, no data (Farah Iqbal, P15951)
  // ----------------------------------------------------------------

  router.get('/prototype-setup/preset/pharmacy-hq-no-data', (req, res) => {
    resetSession(req)
    const data = req.session.data
    data.currentUserId = '6015872204914'
    data.currentOrganisationId = 'P15951'
    setAppointmentsInterfaceForUserOrganisations(data, data.currentUserId, false)
    // Remove all pharmacies belonging to P15951 to start with a clean slate
    data.organisations = data.organisations.filter(org => org.companyId !== 'P15951' || org.type === 'Pharmacy HQ')
    res.redirect(getDefaultLandingPath(data, data.currentOrganisationId))
  })

  // ----------------------------------------------------------------
  // Preset: Recorder, single organisation (Ocean Merritt, FS2847)
  // ----------------------------------------------------------------

  router.get('/prototype-setup/preset/recorder-single', (req, res) => {
    resetSession(req)
    const data = req.session.data
    data.currentUserId = '1394978032564'
    data.currentOrganisationId = 'FS2847'
    setAppointmentsInterfaceForUserOrganisations(data, data.currentUserId, false)
    res.redirect(getDefaultLandingPath(data, data.currentOrganisationId))
  })

  // ----------------------------------------------------------------
  // Preset: Trust with all vaccines (Kaisley Wells, RFF)
  // ----------------------------------------------------------------

  router.get('/prototype-setup/preset/all-vaccines-trust', (req, res) => {
    resetSession(req)
    const data = req.session.data
    data.currentUserId = '5960938237423'
    data.currentOrganisationId = 'RFF'
    setAppointmentsInterfaceForUserOrganisations(data, data.currentUserId, false)
    setupBatchesForOrg(data, 'RFF')
    addRandomUsers(data, 'RFF', 10)
    addRandomVaccinations(data, 'RFF', 30)
    res.redirect(getDefaultLandingPath(data, data.currentOrganisationId))
  })

  // ----------------------------------------------------------------
  // Preset: Regions interface (Jason White, Y56)
  // ----------------------------------------------------------------

  router.get('/prototype-setup/preset/regions', (req, res) => {
    resetSession(req)
    const data = req.session.data
    data.currentUserId = '636436353252'
    data.currentOrganisationId = 'Y56'
    res.redirect('/regions')
  })

  // ----------------------------------------------------------------
  // Preset: Limited-vaccine pharmacy (Jeremy Blue Holborn, FT81513)
  // ----------------------------------------------------------------

  router.get('/prototype-setup/preset/limited-vaccine-pharmacy', (req, res) => {
    resetSession(req)
    const data = req.session.data
    data.currentUserId = '633464144'
    data.currentOrganisationId = 'FT81513'
    setAppointmentsInterfaceForUserOrganisations(data, data.currentUserId, false)
    setupBatchesForOrgVaccines(data, 'FT81513', ['MMR', 'flu (London service)'])
    addRandomVaccinations(data, 'FT81513', 10)
    res.redirect(getDefaultLandingPath(data, data.currentOrganisationId))
  })

  // ----------------------------------------------------------------
  // Preset: Recorder at pharmacy with appointments interface enabled
  // ----------------------------------------------------------------

  router.get('/prototype-setup/preset/recorder-pharmacy-with-appointments', (req, res) => {
    resetSession(req)
    const data = req.session.data

    data.currentUserId = '8215736940128'
    data.currentOrganisationId = 'FR4V56'
    setAppointmentsInterfaceForUserOrganisations(data, data.currentUserId, true)

    // Priya Nolan needs colleagues to select as vaccinators when setting up today’s appointments
    createRandomUser(data, 'FR4V56', 'Recorder', true)
    createRandomUser(data, 'FR4V56', 'Recorder', true)

    setupBatchesForOrg(data, 'FR4V56')
    addRandomVaccinations(data, 'FR4V56', 10)
    res.redirect(getDefaultLandingPath(data, data.currentOrganisationId))
  })

  // ----------------------------------------------------------------
  // Preset: Basic GP user
  // ----------------------------------------------------------------

  router.get('/prototype-setup/preset/gp-surgery', (req, res) => {
    resetSession(req)
    const data = req.session.data

    const scenarioUser = SIGN_IN_USERS.find(user => user.id === '12345678')
    ensureUserExistsForScenario(data, scenarioUser)

    data.currentUserId = '12345678'
    data.currentOrganisationId = 'FA425'
    setAppointmentsInterfaceForUserOrganisations(data, data.currentUserId, false)

    setupBatchesForOrg(data, 'FA425')
    addRandomVaccinations(data, 'FA425', 10)
    res.redirect(getDefaultLandingPath(data, data.currentOrganisationId))
  })

  // ----------------------------------------------------------------
  // Custom configuration — Step 1: Choose user
  // ----------------------------------------------------------------

  router.get('/prototype-setup/custom-config', (req, res) => {
    const customConfig = req.session.data.customConfig || {}
    const radioItems = SIGN_IN_USERS.map(user => ({
      value: user.id,
      text: user.name,
      hint: { text: `${user.role} — ${user.orgDescription}` },
      checked: customConfig.userId === user.id
    }))
    res.render('prototype-setup/custom-config-user', {
      radioItems,
      currentStep: 1,
      ...buildCustomConfigViewModel(customConfig)
    })
  })

  router.post('/prototype-setup/custom-config', (req, res) => {
    if (!req.body.userId) {
      const customConfig = req.session.data.customConfig || {}
      const radioItems = SIGN_IN_USERS.map(user => ({
        value: user.id,
        text: user.name,
        hint: { text: `${user.role} — ${user.orgDescription}` },
        checked: false
      }))
      res.render('prototype-setup/custom-config-user', {
        radioItems,
        currentStep: 1,
        userSelectionError: 'required'
        ,
        ...buildCustomConfigViewModel(customConfig)
      })
      return
    }
    const selectedUser = SIGN_IN_USERS.find(u => u.id === req.body.userId)
    ensureUserExistsForScenario(req.session.data, selectedUser)
    req.session.data.customConfig = {
      ...(req.session.data.customConfig || {}),
      userId: req.body.userId,
      organisationId: selectedUser ? selectedUser.orgId : null,
      appointmentsInterfaceEnabled: selectedUser ? selectedUser.appointmentsInterfaceEnabled : undefined
    }
    res.redirect('/prototype-setup/custom-config/vaccines')
  })

  // ----------------------------------------------------------------
  // Custom configuration — Step 2: Vaccines
  // ----------------------------------------------------------------

  router.get('/prototype-setup/custom-config/vaccines', (req, res) => {
    const customConfig = req.session.data.customConfig || {}
    const allVaccines = getAvailableVaccines(req.session.data)
    const selectedVaccines = customConfig.vaccines || []
    const selectedVaccineProducts = customConfig.vaccineProducts || []
    const productValueDelimiter = '__product__'
    const allVaccinesSelected = allVaccines.length > 0 && allVaccines.every(vaccine => selectedVaccines.includes(vaccine.name))

    const checkboxItems = [
      {
        value: '__allVaccines',
        text: 'Select all vaccines',
        checked: allVaccinesSelected
      },
      {
        divider: 'or'
      },
      ...allVaccines.map(vaccine => ({
        value: vaccine.name,
        text: vaccine.name.charAt(0).toUpperCase() + vaccine.name.slice(1),
        checked: selectedVaccines.includes(vaccine.name),
        conditional: {
          html: `
            <div class="nhsuk-form-group nhsuk-u-margin-bottom-0">
              <fieldset class="nhsuk-fieldset" aria-describedby="${vaccine.name}-products-hint">
                <legend class="nhsuk-fieldset__legend nhsuk-fieldset__legend--s">Vaccine products</legend>
                <div class="nhsuk-hint" id="${vaccine.name}-products-hint">Choose one or more products for ${vaccine.name}.</div>
                ${vaccine.products.map(product => {
                  const productValue = `${vaccine.name}${productValueDelimiter}${product.name}`
                  return `
                    <div class="nhsuk-checkboxes__item">
                      <input
                        class="nhsuk-checkboxes__input"
                        id="product-${productValue.replace(/[^a-zA-Z0-9]/g, '-') }"
                        name="vaccineProducts"
                        type="checkbox"
                        value="${productValue}"
                        ${selectedVaccineProducts.includes(productValue) ? 'checked' : ''}
                      >
                      <label class="nhsuk-label nhsuk-checkboxes__label" for="product-${productValue.replace(/[^a-zA-Z0-9]/g, '-') }">${product.name}</label>
                    </div>
                  `
                }).join('')}
              </fieldset>
            </div>
          `
        }
      }))
    ]
    res.render('prototype-setup/custom-config-vaccines', {
      checkboxItems,
      currentStep: 2,
      ...buildCustomConfigViewModel(customConfig)
    })
  })

  router.post('/prototype-setup/custom-config/vaccines', (req, res) => {
    const selectedVaccines = (req.body.selectedVaccines
      ? (Array.isArray(req.body.selectedVaccines) ? req.body.selectedVaccines : [req.body.selectedVaccines])
      : [])
      .filter(value => value && value !== '_unchecked')

    const explicitVaccineSelections = selectedVaccines.filter(value => value !== '__allVaccines')
    const allVaccines = getAvailableVaccines(req.session.data).map(vaccine => vaccine.name)
    const enabledVaccines = selectedVaccines.includes('__allVaccines') && explicitVaccineSelections.length === 0
      ? allVaccines
      : explicitVaccineSelections

    const selectedVaccineProducts = (req.body.vaccineProducts
      ? (Array.isArray(req.body.vaccineProducts) ? req.body.vaccineProducts : [req.body.vaccineProducts])
      : [])
      .filter(value => value && value !== '_unchecked' && value.includes('__product__'))

    const filteredVaccineProducts = selectedVaccines.includes('__allVaccines') && explicitVaccineSelections.length === 0
      ? []
      : selectedVaccineProducts.filter(productValue =>
          enabledVaccines.some(vaccineName => productValue.startsWith(`${vaccineName}__product__`))
        )

    req.session.data.customConfig = {
      ...(req.session.data.customConfig || {}),
      vaccines: enabledVaccines,
      vaccineProducts: filteredVaccineProducts
    }
    res.redirect('/prototype-setup/custom-config/batches')
  })

  // ----------------------------------------------------------------
  // Custom configuration — Step 3: Batches per vaccine product
  // ----------------------------------------------------------------

  router.get('/prototype-setup/custom-config/batches', (req, res) => {
    res.render('prototype-setup/custom-config-batches', {
      currentStep: 3,
      ...buildCustomConfigViewModel(req.session.data.customConfig || {})
    })
  })

  router.post('/prototype-setup/custom-config/batches', (req, res) => {
    const selectedBatchOption = req.body.batchesPerProduct
    const customBatchCount = String(req.body.customBatchesPerProduct || '').trim()

    if (selectedBatchOption === 'custom' && !/^\d+$/.test(customBatchCount)) {
      const customConfig = {
        ...(req.session.data.customConfig || {}),
        batchesPerProduct: customBatchCount
      }

      res.render('prototype-setup/custom-config-batches', {
        currentStep: 3,
        batchCountError: 'invalid-number',
        ...buildCustomConfigViewModel(customConfig)
      })
      return
    }

    req.session.data.customConfig = {
      ...(req.session.data.customConfig || {}),
      batchesPerProduct: selectedBatchOption === 'custom' ? customBatchCount : selectedBatchOption
    }
    res.redirect('/prototype-setup/custom-config/data')
  })

  // ----------------------------------------------------------------
  // Custom configuration — Step 4: Data volume
  // ----------------------------------------------------------------

  router.get('/prototype-setup/custom-config/data', (req, res) => {
    res.render('prototype-setup/custom-config-data-users', {
      currentStep: 4,
      ...buildCustomConfigViewModel(req.session.data.customConfig || {})
    })
  })

  router.post('/prototype-setup/custom-config/data', (req, res) => {
    const leadAdministratorValue = String(req.body.additionalUsersLeadAdministrator || '').trim()
    const administratorValue = String(req.body.additionalUsersAdministrator || '').trim()
    const recorderValue = String(req.body.additionalUsersRecorder || '').trim()
    const leadAdministratorVaccinatorsValue = String(req.body.additionalVaccinatorsLeadAdministrator || '').trim()
    const administratorVaccinatorsValue = String(req.body.additionalVaccinatorsAdministrator || '').trim()
    const recorderVaccinatorsValue = String(req.body.additionalVaccinatorsRecorder || '').trim()

    const customConfig = {
      ...(req.session.data.customConfig || {}),
      additionalUsersLeadAdministrator: leadAdministratorValue || '0',
      additionalUsersAdministrator: administratorValue || '0',
      additionalUsersRecorder: recorderValue || '0',
      additionalVaccinatorsLeadAdministrator: leadAdministratorVaccinatorsValue || '0',
      additionalVaccinatorsAdministrator: administratorVaccinatorsValue || '0',
      additionalVaccinatorsRecorder: recorderVaccinatorsValue || '0'
    }

    const fields = [
      {
        key: 'additionalUsersLeadAdministrator',
        value: customConfig.additionalUsersLeadAdministrator,
        href: '#additionalUsersLeadAdministrator'
      },
      {
        key: 'additionalUsersAdministrator',
        value: customConfig.additionalUsersAdministrator,
        href: '#additionalUsersAdministrator'
      },
      {
        key: 'additionalUsersRecorder',
        value: customConfig.additionalUsersRecorder,
        href: '#additionalUsersRecorder'
      },
      {
        key: 'additionalVaccinatorsLeadAdministrator',
        value: customConfig.additionalVaccinatorsLeadAdministrator,
        href: '#additionalVaccinatorsLeadAdministrator'
      },
      {
        key: 'additionalVaccinatorsAdministrator',
        value: customConfig.additionalVaccinatorsAdministrator,
        href: '#additionalVaccinatorsAdministrator'
      },
      {
        key: 'additionalVaccinatorsRecorder',
        value: customConfig.additionalVaccinatorsRecorder,
        href: '#additionalVaccinatorsRecorder'
      }
    ]

    const additionalUserCountErrors = []

    for (const field of fields) {
      if (!/^\d+$/.test(field.value)) {
        additionalUserCountErrors.push({
          code: 'invalid-number',
          href: field.href
        })
      }
    }

    const byPermission = [
      {
        users: customConfig.additionalUsersLeadAdministrator,
        vaccinators: customConfig.additionalVaccinatorsLeadAdministrator,
        vaccinatorFieldHref: '#additionalVaccinatorsLeadAdministrator',
        label: 'Lead administrator vaccinators'
      },
      {
        users: customConfig.additionalUsersAdministrator,
        vaccinators: customConfig.additionalVaccinatorsAdministrator,
        vaccinatorFieldHref: '#additionalVaccinatorsAdministrator',
        label: 'Administrator vaccinators'
      },
      {
        users: customConfig.additionalUsersRecorder,
        vaccinators: customConfig.additionalVaccinatorsRecorder,
        vaccinatorFieldHref: '#additionalVaccinatorsRecorder',
        label: 'Recorder vaccinators'
      }
    ]

    for (const permissionEntry of byPermission) {
      const userCount = parseInt(permissionEntry.users, 10)
      const vaccinatorCount = parseInt(permissionEntry.vaccinators, 10)
      if (!Number.isNaN(userCount) && !Number.isNaN(vaccinatorCount) && vaccinatorCount > userCount) {
        additionalUserCountErrors.push({
          code: 'exceeds-total',
          href: permissionEntry.vaccinatorFieldHref,
          fieldKey: permissionEntry.vaccinatorFieldHref.replace('#', '')
        })
      }
    }

    if (additionalUserCountErrors.length > 0) {
      res.render('prototype-setup/custom-config-data-users', {
        currentStep: 4,
        additionalUserCountErrors,
        additionalUsersLeadAdministratorError: !/^\d+$/.test(customConfig.additionalUsersLeadAdministrator) ? 'invalid-number' : null,
        additionalUsersAdministratorError: !/^\d+$/.test(customConfig.additionalUsersAdministrator) ? 'invalid-number' : null,
        additionalUsersRecorderError: !/^\d+$/.test(customConfig.additionalUsersRecorder) ? 'invalid-number' : null,
        additionalVaccinatorsLeadAdministratorError: !/^\d+$/.test(customConfig.additionalVaccinatorsLeadAdministrator)
          ? 'invalid-number'
          : (parseInt(customConfig.additionalVaccinatorsLeadAdministrator, 10) > parseInt(customConfig.additionalUsersLeadAdministrator, 10)
            ? 'exceeds-total'
            : null),
        additionalVaccinatorsAdministratorError: !/^\d+$/.test(customConfig.additionalVaccinatorsAdministrator)
          ? 'invalid-number'
          : (parseInt(customConfig.additionalVaccinatorsAdministrator, 10) > parseInt(customConfig.additionalUsersAdministrator, 10)
            ? 'exceeds-total'
            : null),
        additionalVaccinatorsRecorderError: !/^\d+$/.test(customConfig.additionalVaccinatorsRecorder)
          ? 'invalid-number'
          : (parseInt(customConfig.additionalVaccinatorsRecorder, 10) > parseInt(customConfig.additionalUsersRecorder, 10)
            ? 'exceeds-total'
            : null),
        ...buildCustomConfigViewModel(customConfig)
      })
      return
    }

    const totalAdditionalUsers =
      (parseInt(customConfig.additionalUsersLeadAdministrator, 10) || 0) +
      (parseInt(customConfig.additionalUsersAdministrator, 10) || 0) +
      (parseInt(customConfig.additionalUsersRecorder, 10) || 0)

    const totalAdditionalVaccinators =
      (parseInt(customConfig.additionalVaccinatorsLeadAdministrator, 10) || 0) +
      (parseInt(customConfig.additionalVaccinatorsAdministrator, 10) || 0) +
      (parseInt(customConfig.additionalVaccinatorsRecorder, 10) || 0)

    req.session.data.customConfig = {
      ...customConfig,
      additionalUsers: totalAdditionalUsers.toString(),
      additionalVaccinators: totalAdditionalVaccinators.toString()
    }
    res.redirect('/prototype-setup/custom-config/data-vaccinations')
  })

  // ----------------------------------------------------------------
  // Custom configuration — Step 5: Vaccination records
  // ----------------------------------------------------------------

  router.get('/prototype-setup/custom-config/data-vaccinations', (req, res) => {
    res.render('prototype-setup/custom-config-data-vaccinations', {
      currentStep: 5,
      ...buildCustomConfigViewModel(req.session.data.customConfig || {})
    })
  })

  router.post('/prototype-setup/custom-config/data-vaccinations', (req, res) => {
    req.session.data.customConfig = {
      ...(req.session.data.customConfig || {}),
      vaccinations: req.body.vaccinations
    }
    res.redirect('/prototype-setup/custom-config/check')
  })

  // ----------------------------------------------------------------
  // Custom configuration — Check your answers
  // ----------------------------------------------------------------

  router.get('/prototype-setup/custom-config/check', (req, res) => {
    const customConfig = req.session.data.customConfig || {}
    res.render('prototype-setup/custom-config-check', {
      ...buildCustomConfigViewModel(customConfig)
    })
  })

  // ----------------------------------------------------------------
  // Custom configuration — Apply
  // ----------------------------------------------------------------

  router.post('/prototype-setup/custom-config/apply', (req, res) => {
    const customConfig = req.session.data.customConfig || {}
    resetSession(req)
    const data = req.session.data

    const selectedUser = SIGN_IN_USERS.find(user => user.id === customConfig.userId)
    ensureUserExistsForScenario(data, selectedUser)

    data.currentUserId = customConfig.userId
    data.currentOrganisationId = customConfig.organisationId

    const orgId = customConfig.organisationId
    const org = data.organisations.find(o => o.id === orgId)

    if (org && customConfig.appointmentsInterfaceEnabled === false) {
      org.appointmentsInterfaceEnabled = false
    }

    const enabledVaccines = customConfig.vaccines || []
    const batchesPerProduct = parseInt(customConfig.batchesPerProduct, 10)
    const selectedProductsByVaccine = getSelectedProductsByVaccine(customConfig.vaccineProducts || [])
    if (enabledVaccines.length > 0) {
      setupBatchesForOrgVaccines(
        data,
        orgId,
        enabledVaccines,
        Number.isNaN(batchesPerProduct) ? undefined : batchesPerProduct,
        selectedProductsByVaccine
      )
    }

    const permissionCounts = {
      'Lead administrator': parseInt(customConfig.additionalUsersLeadAdministrator, 10) || 0,
      Administrator: parseInt(customConfig.additionalUsersAdministrator, 10) || 0,
      Recorder: parseInt(customConfig.additionalUsersRecorder, 10) || 0
    }
    const vaccinatorCounts = {
      'Lead administrator': parseInt(customConfig.additionalVaccinatorsLeadAdministrator, 10) || 0,
      Administrator: parseInt(customConfig.additionalVaccinatorsAdministrator, 10) || 0,
      Recorder: parseInt(customConfig.additionalVaccinatorsRecorder, 10) || 0
    }
    const userCount = permissionCounts['Lead administrator'] + permissionCounts.Administrator + permissionCounts.Recorder

    if (userCount > 0) {
      addRandomUsers(data, orgId, {
        counts: permissionCounts,
        vaccinatorCounts
      })
    } else {
      const fallbackUserCount = parseInt(customConfig.additionalUsers, 10) || 0
      if (fallbackUserCount > 0) {
        addRandomUsers(data, orgId, fallbackUserCount)
      }
    }

    const vaccinationCount = parseInt(customConfig.vaccinations, 10) || 0
    if (vaccinationCount > 0) {
      addRandomVaccinations(data, orgId, vaccinationCount)
    }

    delete data.customConfig
    res.redirect(getDefaultLandingPath(data, data.currentOrganisationId))
  })

}
