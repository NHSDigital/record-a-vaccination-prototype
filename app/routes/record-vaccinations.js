// Returns a date object from a valid year, month, and day.
// Note: inputs can be strings, and month is based on 1 = Jan
// rather than 0 = Jan
// Time is set to midday
function dateFromYearMonthDay(year, month, day) {
  const yearInt = parseInt(year)
  const monthInt = parseInt(month)
  const dayInt = parseInt(day)

  if (yearInt > 0 && monthInt > 0 && dayInt > 0) {
    return new Date(yearInt, (monthInt - 1), dayInt, 12)
  } else {
    return null
  }
}

// If date2 is after date1 return positive number of days,
// if it’s before then negative, if it’s the same then 0.
function daysBetweenDates(date1, date2) {
  if (!date1 || !date2) {
    return null
  }
  const millisecondsInADay = (24 * 3600 * 1000)
  const differenceInMilliseconds = date2.getTime() - date1.getTime()
  const differenceInDays = differenceInMilliseconds / millisecondsInADay

  return Math.floor(differenceInDays)
}

function isFromTodaysAppointment(data) {
  if (data.from !== 'appointments' || !data.appointmentId) {
    return false
  }

  const appointment = data.appointments.find((candidateAppointment) => candidateAppointment.id === data.appointmentId)

  return appointment?.date === 'today'
}

function isFluVaccine(vaccine) {
  return vaccine === "flu" || vaccine === "flu (London service)"
}

function isPatientUnderNine(data) {
  let birthDate

  if (typeof data.dateOfBirth === "string") {
    birthDate = new Date(`${data.dateOfBirth}T12:00:00`)
  } else if (data.dateOfBirth) {
    birthDate = dateFromYearMonthDay(
      data.dateOfBirth.year,
      data.dateOfBirth.month,
      data.dateOfBirth.day
    )
  }

  if (!birthDate || Number.isNaN(birthDate.getTime())) {
    return false
  }

  let referenceDate = new Date()
  if (data.vaccinationToday === "no" && data.vaccinationDate) {
    referenceDate = dateFromYearMonthDay(
      data.vaccinationDate.year,
      data.vaccinationDate.month,
      data.vaccinationDate.day
    ) || referenceDate
  }

  birthDate.setHours(12, 0, 0, 0)
  referenceDate.setHours(12, 0, 0, 0)

  const ninthBirthday = new Date(
    birthDate.getFullYear() + 9,
    birthDate.getMonth(),
    birthDate.getDate(),
    12
  )

  return referenceDate < ninthBirthday
}


module.exports = router => {

  router.get('/record-vaccinations', (req, res) => {
    const data = req.session.data
    const currentOrganisation = res.locals.currentOrganisation

    const vaccinesAddedCount = data.vaccineStock.filter((vaccine) => vaccine.organisationId === currentOrganisation.id).length

    if (vaccinesAddedCount == 0) {
      return res.render('record-vaccinations/no-vaccines-added')
    }

    res.redirect('/record-vaccinations/patient')
  })

  router.get('/record-vaccinations/vaccination-date', (req, res) => {

    const data = req.session.data
    let vaccinationTodayError

    if (isFromTodaysAppointment(data)) {
      // Set vaccination date to today and skip question
      req.session.data.vaccinationToday = "yes"
      return res.redirect('/record-vaccinations/delivery-team')
    }

    if (req.query.showErrors === 'yes') {
      if (!req.session.data.vaccinationToday) {
        vaccinationTodayError = 'required'
      }
    }

    res.render('record-vaccinations/vaccination-date', {
      vaccinationTodayError
    })
  })

  router.post('/record-vaccinations/answer-date', (req, res) => {
    const data = req.session.data

    if (!data.vaccinationToday) {
      return res.redirect('/record-vaccinations/vaccination-date?showErrors=yes')
    }


    res.redirect('/record-vaccinations/delivery-team')
  })

  router.get('/record-vaccinations/patient-history-deceased', (req, res) => {
    const data = req.session.data
    data.firstName = 'Jodie'
    data.lastName = 'Brown'
    data.dateOfBirth = { day: '15', month: '3', year: '1984' }
    data.nhsNumber = '9123456789'
    res.render('record-vaccinations/patient-history-deceased')
  })

  router.get('/record-vaccinations/vaccination-date-deceased', (req, res) => {
    const data = req.session.data
    const vaccinationDate = data.vaccinationDate || {}
    const vaccinationDateAsDate = dateFromYearMonthDay(vaccinationDate.year, vaccinationDate.month, vaccinationDate.day)
    let vaccinationDateError
    const dateOfDeath = new Date(2024, 3, 20, 12) // 20 April 2024

    if (req.query.showError === 'yes') {
      if (!vaccinationDateAsDate) {
        vaccinationDateError = 'Enter the vaccination date'
      } else {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        vaccinationDateAsDate.setHours(0, 0, 0, 0)
        dateOfDeath.setHours(0, 0, 0, 0)

        if (vaccinationDateAsDate >= today) {
          vaccinationDateError = 'Enter a date in the past'
        } else if (vaccinationDateAsDate > dateOfDeath) {
          vaccinationDateError = 'The date of vaccination must be the same as or before the date the patient died (20 April 2024)'
        }
      }
    }

    res.render('record-vaccinations/vaccination-date-deceased', {
      vaccinationDateError
    })
  })

  router.post('/record-vaccinations/answer-date-deceased', (req, res) => {
    const data = req.session.data
    const vaccinationDate = data.vaccinationDate || {}
    const vaccinationDateAsDate = dateFromYearMonthDay(vaccinationDate.year, vaccinationDate.month, vaccinationDate.day)
    const dateOfDeath = new Date(2024, 3, 20, 12) // 20 April 2024

    if (!vaccinationDateAsDate) {
      return res.redirect('/record-vaccinations/vaccination-date-deceased?showError=yes')
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    vaccinationDateAsDate.setHours(0, 0, 0, 0)
    dateOfDeath.setHours(0, 0, 0, 0)

    if (vaccinationDateAsDate >= today) {
      return res.redirect('/record-vaccinations/vaccination-date-deceased?showError=yes')
    }

    if (vaccinationDateAsDate > dateOfDeath) {
      return res.redirect('/record-vaccinations/vaccination-date-deceased?showError=yes')
    }

    data.vaccinationToday = 'no'
    data.patientIsDeceased = true
    res.redirect('/record-vaccinations/delivery-team')
  })

  router.get('/record-vaccinations/delivery-team', (req, res) => {
    let errors = []
    const data = req.session.data
    const currentOrganisation = res.locals.currentOrganisation

    const vaccineStock = data.vaccineStock
    const siteIdsWithVaccines = [...new Set(vaccineStock.map((vaccineAdded) => vaccineAdded.siteId))]

    const sitesInUse = currentOrganisation.sites.filter((site) => siteIdsWithVaccines.includes(site.id))

    // If there’s only 1 site set up (eg a pharmacy), then
    // set that and skip this question.
    if (sitesInUse.length === 1) {
      data.siteId = sitesInUse[0].id
      return res.redirect('/record-vaccinations/vaccinator')
    }

    if (req.query.showErrors === "yes") {
      if (!req.session.data.siteId) {
        errors.push({
          code: "required",
          href: "#site-id"
        })
      }
    }

    res.render('record-vaccinations/delivery-team', {
      sitesInUse,
      errors
    })
  })

  router.post('/record-vaccinations/answer-delivery-team', (req, res) => {
    const data = req.session.data

    if (!data.siteId) {
      return res.redirect('/record-vaccinations/delivery-team?showErrors=yes')
    } else {
      res.redirect('/record-vaccinations/vaccinator')
    }
  })

  router.get('/record-vaccinations/vaccinator', (req, res) => {
    const data = req.session.data
    let vaccinatorError

    let otherVaccinators = data.users
      .filter((user) => {

        const userOrgnisationSetting = (user.organisations || []).find((organisation) => organisation.id === data.currentOrganisationId)

        return (user.id != data.currentUserId) && userOrgnisationSetting && userOrgnisationSetting.vaccinator && (userOrgnisationSetting.status === "Active")
      })
      .sort((a, b) => {
        const nameA = a.firstName.toUpperCase(); // ignore upper and lowercase
        const nameB = b.firstName.toUpperCase(); // ignore upper and lowercase
        if (nameA < nameB) {
          return -1;
        }
        if (nameA > nameB) {
          return 1;
        }
        return 0;
      })

    if (req.query.showErrors === 'yes') {
      if (!req.session.data.vaccinatorId) {
        vaccinatorError = 'required'
      }
    }

    // If we’re recording a vaccination from today’s appointments, and there’s
    // only 1 vaccinator set as present, then set them as the vaccinator
    // and skip the question.
    if (data.appointmentId && Array.isArray(data.vaccinatorIds) && data.vaccinatorIds.length == 1) {
      req.session.data.vaccinatorId = data.vaccinatorIds[0]
      return res.redirect('/record-vaccinations/vaccine')
    }

    res.render('record-vaccinations/vaccinator', {
      vaccinatorError,
      otherVaccinators
    })
  })

  router.post('/record-vaccinations/answer-vaccinator', (req, res) => {
    const data = req.session.data

    if (!data.vaccinatorId) {
      return res.redirect('/record-vaccinations/vaccinator?showErrors=yes')
    }
    res.redirect('/record-vaccinations/vaccine')
  })

  router.get('/record-vaccinations/vaccine', (req, res) => {
    let vaccineError, vaccineProductError
    const data = req.session.data

    const vaccineStock = data.vaccineStock.filter((vaccine) => vaccine.siteId === data.siteId)
    const vaccinesAdded = [...new Set(vaccineStock.map((vaccineAdded) => vaccineAdded.vaccine))]
    const vaccineProductsAdded = [...new Set(vaccineStock.map((vaccineAdded) => vaccineAdded.vaccineProduct))]

    let vaccinesAvailable = JSON.parse(JSON.stringify(data.vaccines)).filter((vaccine) => vaccinesAdded.includes(vaccine.name))

    // Filter all vaccine products to only show ones with batches added
    for (let vaccineAvailable of vaccinesAvailable) {
      vaccineAvailable.products = vaccineAvailable.products.filter((vaccineProduct) => vaccineProductsAdded.includes(vaccineProduct.name))
    }

    if (req.query.showErrors === 'yes') {
      if (!data.vaccine) {
        vaccineError = 'required'
      }

      if (data.vaccine && !req.session.data.vaccineProduct) {
        vaccineProductError = 'required'
      }
    }

    res.render('record-vaccinations/vaccine', {
      vaccineError,
      vaccineProductError,
      vaccinesAvailable
    })
  })

  router.post('/record-vaccinations/answer-vaccine', (req, res) => {
    const data = req.session.data

    if (!data.vaccine || !data.vaccineProduct) {
      return res.redirect('/record-vaccinations/vaccine?showErrors=yes')
    }
    res.redirect('/record-vaccinations/batch')
  })

  router.get('/record-vaccinations/vaccine-product', (req, res) => {
    let vaccineProductError
    const data = req.session.data

    // Used to detect whether the user actually changes their answer
    data.vaccineProductBeforeChange = data.vaccineProduct

    const vaccineStock = data.vaccineStock.filter((vaccine) => vaccine.siteId === data.siteId && vaccine.vaccine === data.vaccine)
    const vaccineProductsAdded = [...new Set(vaccineStock.map((vaccineAdded) => vaccineAdded.vaccineProduct))]

    const vaccineAvailable = JSON.parse(JSON.stringify(data.vaccines)).find((vaccine) => vaccine.name === data.vaccine)
    const vaccineProductsAvailable = (vaccineAvailable.products || []).filter((vaccineProduct) => vaccineProductsAdded.includes(vaccineProduct.name))

    if (req.query.showErrors === 'yes' && !data.vaccineProduct) {
      vaccineProductError = 'required'
    }

    res.render('record-vaccinations/vaccine-product', {
      vaccineProductError,
      vaccineProductsAvailable
    })
  })

  router.post('/record-vaccinations/answer-vaccine-product', (req, res) => {
    const data = req.session.data

    if (!data.vaccineProduct) {
      return res.redirect('/record-vaccinations/vaccine-product?showErrors=yes')
    }

    const vaccineProductChanged = data.vaccineProduct !== data.vaccineProductBeforeChange
    delete data.vaccineProductBeforeChange

    if (data.repeatVaccination === 'yes' && vaccineProductChanged) {
      // Batch is tied to the vaccine product, so it must be re-selected
      data.vaccineBatch = ''
      return res.redirect('/record-vaccinations/batch')
    }

    res.redirect('/record-vaccinations/review-previous')
  })


  router.post('/record-vaccinations/answer-patient-nhs-number-known', (req, res) => {

    const nhsNumberKnown = req.session.data.nhsNumberKnown;
    req.session.data.nhsNumber = req.session.data.nhsNumber.trim()
    const nhsNumber = req.session.data.nhsNumber.replaceAll(' ', '')

    if (nhsNumberKnown === "yes" && nhsNumber.match(/^\d{10}$/) &&  nhsNumber.startsWith('9')) {

      req.session.data.firstName = "Jodie"
      req.session.data.lastName = "Brown"
      req.session.data.dateOfBirth = {day: "15", month: "8", year: "1949"}
      req.session.data.postcode = "GD3 I83"

      res.redirect('/record-vaccinations/patient-history')
    } else if (nhsNumberKnown === "no") {
      res.redirect('/record-vaccinations/patient-search')
    } else {
      res.redirect('/record-vaccinations/patient?showError=yes')
    }
  })

  router.get('/record-vaccinations/patient', (req, res) => {

    const data = req.session.data
    const nhsNumberKnown = data.nhsNumberKnown
    const nhsNumber = String(data.nhsNumber).replaceAll(' ', '')

    let nhsNumberKnownError, nhsNumberError
    let errorList = []

    if (req.query.showError == 'yes') {

      if (!nhsNumberKnown) {
        nhsNumberKnownError = {
          code: "required",
          href: "#nhs-number-known-1"
        }
        errorList.push(nhsNumberKnownError)
      }

      if (nhsNumberKnown === 'yes') {

        if (nhsNumber == '') {
          nhsNumberError = {
            code: "required",
            href: "#nhs-number"
          }
          errorList.push(nhsNumberError)
        } else if (nhsNumber.match(/[^\d]/)) {
          nhsNumberError = {
            code: "invalid-format",
            href: "#nhs-number"
          }
          errorList.push(nhsNumberError)
        } else if (nhsNumber.length != 10) {
          nhsNumberError = {
            code: "invalid-length",
            href: "#nhs-number"
          }
          errorList.push(nhsNumberError)
        } else if (!nhsNumber.startsWith('9')) {

          nhsNumberError = {
            code: "invalid-prefix",
            href: "#nhs-number"
          }
          errorList.push(nhsNumberError)
        }

      }
    }


    res.render('record-vaccinations/patient', {
      nhsNumberKnownError,
      nhsNumberError,
      errorList
    })
  })


 router.post('/record-vaccinations/patient-search', (req, res) => {
    const data = req.session.data
    const firstName = req.session.data.firstName;
    const lastName = req.session.data.lastName;
    const dateOfBirth = req.session.data.dateOfBirth;
    const postcode = req.session.data.postcode;
    let errors = []
    let firstNameError, lastNameError, dateOfBirthError, postcodeError

    if (firstName === "") {
      firstNameError = "required"
      errors.push({
        code: firstNameError,
        href: "#firstName"
      })
    }

    if (lastName === "") {
      lastNameError = "required"
      errors.push({
        code: lastNameError,
        href: "#lastName"
      })
    }

    if (dateOfBirth.day === "" || dateOfBirth.month  === "" || dateOfBirth.year === "") {
      dateOfBirthError = "required"
      errors.push({
        code: dateOfBirthError,
        href: "#dateOfBirth"
      })
    }

    if (errors.length === 0) {

      // If day of month is odd, pretend there’s no search result
      if (Number(dateOfBirth.day) % 2) {
        res.redirect('/record-vaccinations/no-search-result')

      // If postcode blank, pretend there’s multiple results
      } else if (postcode === "") {
        res.redirect('/record-vaccinations/refine-search-result')

      // Otherwise pretend there is a single result and
      // go to patient details page
      } else {
        data.firstName = 'Jodie'
        data.lastName =  'Brown'
        data.nhsNumber = '9123456788'
        res.redirect('/record-vaccinations/patient-history')
      }
    } else {
      res.render('record-vaccinations/patient-search', {
        errors,
        firstNameError,
        lastNameError,
        dateOfBirthError,
        postcodeError
      })
    }
  })


 router.get('/record-vaccinations/create-a-record', (req, res) => {

  const firstName = req.session.data.firstName;
  const lastName = req.session.data.lastName;
  const dateOfBirth = req.session.data.dateOfBirth;
  const postcode = req.session.data.postcode;
  const gender = req.session.data.gender;
  let errors = []
  let firstNameError, lastNameError, dateOfBirthError, postcodeError, genderError

  if (req.query.showErrors == 'yes') {
    if (firstName === "") {
      firstNameError = "required"
      errors.push({
        code: firstNameError,
        href: "#firstName"
      })
    }

    if (lastName === "") {
      lastNameError = "required"
      errors.push({
        code: lastNameError,
        href: "#lastName"
      })
    }

    if (dateOfBirth.day === "" || dateOfBirth.month  === "" || dateOfBirth.year === "") {
      dateOfBirthError = "required"
      errors.push({
        code: dateOfBirthError,
        href: "#dateOfBirth"
      })
    }

    if (postcode === "") {
      postcodeError = "required"
      errors.push({
        code: postcodeError,
        href: "#postcode"
      })
    }

    if (!gender) {
      genderError = "required"
      errors.push({
        code: genderError,
        href: "#gender"
      })
    }
  }

  res.render('record-vaccinations/create-a-record', {
    errors,
    firstNameError,
    lastNameError,
    dateOfBirthError,
    postcodeError,
    genderError
  })
})


  router.post('/record-vaccinations/create-a-record', (req, res) => {
    const data = req.session.data
    const firstName = data.firstName;
    const lastName = data.lastName;
    const dateOfBirth = data.dateOfBirth;
    const postcode = data.postcode;
    const gender = data.gender;

    if (firstName != '' && lastName != '' && dateOfBirth.day != '' && dateOfBirth.month != '' && dateOfBirth.year != '' && postcode != '' && gender != '') {

      res.redirect('/record-vaccinations/patient-history-none')
    } else {
      res.redirect('/record-vaccinations/create-a-record?showErrors=yes')
    }

  })

  router.get('/record-vaccinations/patient-estimated-due-date', (req, res) => {

    const showError = req.query.showError
    const data = req.session.data
    const pregnancyDueDate = dateFromYearMonthDay(data.pregnancyDueDate?.year, data.pregnancyDueDate?.month, data.pregnancyDueDate?.day);

    let dateErrorMessage = false

    if (showError === 'yes') {

      if (!pregnancyDueDate) {
        dateErrorMessage = "required"
      } else if (data.vaccinationToday === "yes") {

        const vaccinationDate = new Date()

        // Estimated due date is based on 40 weeks (280 days) since last period
        const numberOfDaysPregnant = 280 - daysBetweenDates(vaccinationDate, pregnancyDueDate)

        if (numberOfDaysPregnant < 21) {
          dateErrorMessage = "too-far-in-future"
        } else if (numberOfDaysPregnant > 308) {
          dateErrorMessage = "more-than-44-weeks"
        }

      }
    }

    res.render('record-vaccinations/patient-estimated-due-date', {
      dateErrorMessage
    })
  })


  // Routing page after setting pregnancy estimated due date
  router.post('/record-vaccinations/save-estimated-due-date', (req, res) => {

    const data = req.session.data
    const pregnancyDueDate = dateFromYearMonthDay(data.pregnancyDueDate?.year, data.pregnancyDueDate?.month, data.pregnancyDueDate?.day)

    // Re-render with error if date is not set
    if (!pregnancyDueDate) {
      return res.redirect('/record-vaccinations/patient-estimated-due-date?showError=yes')
    }

    // Skip to consent page if the vaccination happened in the past
    // as it’s then too late for any warnings
    if (data.vaccinationToday != "yes") {
      return res.redirect('/record-vaccinations/consent')
    }

    // Vaccination date is today
    const vaccinationDate = new Date()

    // Estimated due date is based on 40 weeks (280 days) since last period
    const numberOfDaysPregnant = 280 - daysBetweenDates(vaccinationDate, pregnancyDueDate)

    // Being less than 3 weeks or more than 44 weeks (308 days) pregnant
    // results in an error
    if (numberOfDaysPregnant < 21 || numberOfDaysPregnant > 308) {
      return res.redirect('/record-vaccinations/patient-estimated-due-date?showError=yes')
    }

    // RSV is recommended from 28+ weeks (196 days)
    if (data.vaccinationToday == 'yes' && data.vaccine === "RSV" && numberOfDaysPregnant < 196) {
      res.redirect('/record-vaccinations/rsv/not-yet-28-weeks-pregnant-warning')

    // Pertussis is recommended between 16 weeks (112 days) and 32 weeks
    } else if (data.vaccinationToday == 'yes' && data.vaccine === "pertussis" && numberOfDaysPregnant < 112) {
      res.redirect('/record-vaccinations/pertussis/not-yet-16-weeks-pregnant-warning')
    } else {
      res.redirect('/record-vaccinations/consent')
    }

  });

  router.get('/record-vaccinations/rsv/not-yet-28-weeks-pregnant-warning', (req, res) => {

    const data = req.session.data
    const pregnancyDueDate = dateFromYearMonthDay(data.pregnancyDueDate?.year, data.pregnancyDueDate?.month, data.pregnancyDueDate?.day)

    if (!pregnancyDueDate) {
      return res.render('record-vaccinations/rsv/not-yet-28-weeks-pregnant-warning')
    }

    // Vaccination date is today
    const vaccinationDate = new Date()

    // Estimated due date is based on 40 weeks (280 days) since last period
    const numberOfDaysPregnant = 280 - daysBetweenDates(vaccinationDate, pregnancyDueDate)

    const fullWeeksPregnant = Math.floor(numberOfDaysPregnant / 7)
    const remainderDaysPregnant = (numberOfDaysPregnant % 7)

    res.render('record-vaccinations/rsv/not-yet-28-weeks-pregnant-warning', {
      fullWeeksPregnant,
      remainderDaysPregnant
    })

  })

  router.get('/record-vaccinations/pertussis/not-yet-16-weeks-pregnant-warning', (req, res) => {

    const data = req.session.data
    const pregnancyDueDate = dateFromYearMonthDay(data.pregnancyDueDate?.year, data.pregnancyDueDate?.month, data.pregnancyDueDate?.day)

    if (!pregnancyDueDate) {
      return res.render('record-vaccinations/pertussis/not-yet-16-weeks-pregnant-warning')
    }

    // Vaccination date is today
    const vaccinationDate = new Date()

    // Estimated due date is based on 40 weeks (280 days) since last period
    const numberOfDaysPregnant = 280 - daysBetweenDates(vaccinationDate, pregnancyDueDate)

    const fullWeeksPregnant = Math.floor(numberOfDaysPregnant / 7)
    const remainderDaysPregnant = (numberOfDaysPregnant % 7)

    res.render('record-vaccinations/pertussis/not-yet-16-weeks-pregnant-warning', {
      fullWeeksPregnant,
      remainderDaysPregnant
    })

  })

  router.get('/record-vaccinations/eligibility', (req, res) => {
    const data = req.session.data
    const from = req.query.from
    const eligibility = data.eligibility
    const doseRequired = isFluVaccine(data.vaccine) && isPatientUnderNine(data)
    let errors = []

    if (req.query.showErrors === "yes") {
      if (!eligibility || eligibility === "" || eligibility == []) {
        errors.push({
          code: "required",
          href: "#eligibility-1"
        })
      }
    }

    res.render('record-vaccinations/eligibility', {
      errors,
      from,
      doseRequired
    })
  })

  router.post('/record-vaccinations/answer-eligibility', (req, res) => {
    const data = req.session.data
    const eligibility = data.eligibility

    let rsvWarning = false
    if (eligibility === "Pregnant" && data.vaccine === "RSV" && data.vaccinationToday === "yes" && data.pregnancyDueDate?.day) {
      const pregnancyDueDate = dateFromYearMonthDay(data.pregnancyDueDate.year, data.pregnancyDueDate.month, data.pregnancyDueDate.day)
      if (pregnancyDueDate) {
        const vaccinationDate = new Date()
        const numberOfDaysPregnant = 280 - daysBetweenDates(vaccinationDate, pregnancyDueDate)
        rsvWarning = numberOfDaysPregnant < 196
      }
    }

    let pertussisWarning = false
    if (eligibility === "Pregnant" && data.vaccine === "pertussis" && data.vaccinationToday === "yes" && data.pregnancyDueDate?.day) {
      const pregnancyDueDate = dateFromYearMonthDay(data.pregnancyDueDate.year, data.pregnancyDueDate.month, data.pregnancyDueDate.day)
      if (pregnancyDueDate) {
        const vaccinationDate = new Date()
        const numberOfDaysPregnant = 280 - daysBetweenDates(vaccinationDate, pregnancyDueDate)
        pertussisWarning = numberOfDaysPregnant < 112
      }
    }

    let nextPage;

    if (!eligibility || eligibility === "" || eligibility == []) {

      nextPage = "/record-vaccinations/eligibility?showErrors=yes"

    } else if (eligibility === "Pregnant" && data.vaccine === "RSV" && !data.pregnancyDueDate?.day) {

      nextPage = "/record-vaccinations/patient-estimated-due-date"

    } else if (rsvWarning) {

      nextPage = "/record-vaccinations/rsv/not-yet-28-weeks-pregnant-warning"

    } else if (eligibility === "Pregnant" && data.vaccine === "pertussis" && !data.pregnancyDueDate?.day) {

      nextPage = "/record-vaccinations/patient-estimated-due-date"

    } else if (pertussisWarning) {

      nextPage = "/record-vaccinations/pertussis/not-yet-16-weeks-pregnant-warning"

    } else if (data.vaccine == "flu" && data.eligibility === "Healthcare worker") {

      nextPage = "/record-vaccinations/healthcare-worker"

    } else if (data.vaccine == "COVID-19" && (!data.locationType || data.locationType === "")) {

      nextPage = "/record-vaccinations/location"

    } else if (data.repeatVaccination === "yes") {

      nextPage = "/record-vaccinations/review-previous"

    } else {

      nextPage = "/record-vaccinations/consent"

    }

    res.redirect(nextPage)
  })

  router.post('/record-vaccinations/confirmed', (req, res) => {

    const data = req.session.data
    const currentOrganisation = res.locals.currentOrganisation

    const generatedId = Math.floor(Math.random() * 10000000).toString()

    const dateToday = new Date()

    const dayToday = (dateToday.getDate())
    // Months in JavaScript are zero-indexed
    const monthToday = (dateToday.getMonth() + 1)
    const yearToday = (dateToday.getFullYear())

    if (data.vaccinationToday === 'yes') {
      data.vaccinationDate = {}
      data.vaccinationDate.day = String(dayToday)
      data.vaccinationDate.month = String(monthToday)
      data.vaccinationDate.year = String(yearToday)
    }

    data.vaccinationsRecorded.push({
      id: generatedId,
      date: data.vaccinationDate,
      vaccine: data.vaccine,
      vaccineProduct: data.vaccineProduct,
      patient: {
        name: "" + data.firstName + " " + data.lastName,
        nhsNumber: data.nhsNumber
      },
      batchNumber: data.vaccineBatch,
      batchExpiryDate: "2025-12-05",
      organisationId: currentOrganisation.id,
      siteId: data.siteId,
      vaccinatorId: data.vaccinatorId,
      eligibility: data.eligibility,
      pregnancyDueDate: data.pregnancyDueDate,
      consent: data.consent,
      injectionSite: data.injectionSite,
      notes: data.notes,
      editable: true
    })

    data.lastAddedVaccinationId = generatedId

    // Add the vaccination ID to the appointment so that
    // we can filter the appointments list by which ones have
    // been given
    if (data.appointmentId) {
      const appointment = data.appointments.find((appointment) => appointment.id == data.appointmentId)

      appointment.vaccinationIds ||= []
      appointment.vaccinationIds.push(generatedId)
    }

    res.redirect('/record-vaccinations/done')
  })


  router.get('/record-vaccinations/done', (req, res) => {
    const data = req.session.data
    let errors = []
    let error

    const lastAddedVaccination = data.vaccinationsRecorded.find((record) => record.id === data.lastAddedVaccinationId)

    if (req.query.showErrors === 'yes') {
      if (!data.nextStep) {
        error = {
          code: "required",
          href: "#next-step-1"
        }
        errors.push(error)
      }
    }

    res.render('record-vaccinations/done', {
      lastAddedVaccination,
      errors,
      error
    })
  })

  router.get('/record-vaccinations/healthcare-worker', (req, res) => {

    let healthcareWorkerRoleError
    let errors = []
    const data = req.session.data
    const healthcareWorker = data.healthcareWorker

    if (req.query.showErrors === 'yes') {
      if (!healthcareWorker || healthcareWorker === '') {
        healthcareWorkerRoleError = {
          code: "required",
          href: "#healthcare-worker-1"
        }
        errors.push(healthcareWorkerRoleError)
      }
    }

    res.render('record-vaccinations/healthcare-worker', {
      errors,
      healthcareWorkerRoleError
    })
  })

  // Routing for after healthcare worker question
  router.post('/record-vaccinations/answer-healthcare-worker', (req, res) => {
    const data = req.session.data
    const healthcareWorker = data.healthcareWorker
    let nextPage

    if (!healthcareWorker || healthcareWorker === '') {
      nextPage = '/record-vaccinations/healthcare-worker?showErrors=yes'
    } else if (data.repeatVaccination === "yes") {
      nextPage = '/record-vaccinations/review-previous'
    } else {
      nextPage = '/record-vaccinations/consent'
    }

    res.redirect(nextPage)

  })

  // Routing page after DONE
  router.post('/record-vaccinations/what-next', (req, res) => {

    const data = req.session.data
    const answer = data.nextStep

    if (answer) {
      // Reset these value regardless of next step
      data.injectionSite = ""
      data.otherInjectionSite = ""
      data.consent = ""
      data.consentClinicianName = ""
      data.consentAttorneyName = ""
      data.consentParentName = ""
      data.consentAdvocateName = ""
      data.consentDeputyName = ""
      data.doseAmount = ""
    }

    if (answer === 'same-vaccination-another-patient') {
      data.appointmentId = ""

      req.session.data.firstName = ""
      req.session.data.lastName = ""
      req.session.data.nhsNumber = ""

      // newly added batch becomes the default
      if (data.vaccineBatch == 'add-new') {
        data.vaccineBatch = data.newBatchNumber
        data.vaccineExpiryDate = data.newBatchExpiryDate
        data.newBatchNumber = ""
      }

      res.redirect('/record-vaccinations/review-previous?repeatVaccination=yes&repeatPatient=no')

    } else if (answer === 'same-patient-another-vaccination') {

      req.session.data.vaccine = ""
      req.session.data.vaccineProduct = ""
      req.session.data.vaccineBatch = ""
      req.session.data.eligibility = ""
      req.session.data.vaccineDose = ""

      res.redirect('/record-vaccinations/patient-history?repeatPatient=yes&repeatVaccination=no')

    } else if (answer === 'different-vaccination-another-patient') {
      data.appointmentId = ""

      req.session.data.vaccine = ""
      req.session.data.vaccineProduct = ""
      req.session.data.vaccineBatch = ""
      req.session.data.eligibility = ""
      req.session.data.nhsNumber = ""
      req.session.data.healthcareWorker = ""
      req.session.data.vaccineDose = ""

      res.redirect('/record-vaccinations/?repeatPatient=no&repeatVaccination=no')

    } else if (answer === 'appointments') {
      data.appointmentId = ""

      req.session.data.vaccine = ""
      req.session.data.vaccineProduct = ""
      req.session.data.vaccineBatch = ""
      req.session.data.eligibility = ""
      req.session.data.nhsNumber = ""
      req.session.data.healthcareWorker = ""
      req.session.data.vaccineDose = ""
      req.session.data.vaccinationToday = ""
      req.session.data.vaccinatorId = ""

      res.redirect('/appointments')

    } else {
      res.redirect('/record-vaccinations/done?showErrors=yes')
    }

  })

  router.get('/record-vaccinations/batch', (req, res) => {
    let error
    const data = req.session.data

    const vaccine = data.vaccineStock.find(function(batch) {
      return (batch.vaccineProduct === data.vaccineProduct) &&
        (batch.vaccine === data.vaccine) &&
        (batch.organisationId === data.currentOrganisationId) &&
        (batch.siteId === data.siteId)
    }) || {}

    const dateToday = new Date()

    const batches = (vaccine.batches || [])
      .filter(function(batch) {
        const expiryDate = new Date(Date.parse(batch.expiryDate))

        return (expiryDate > dateToday)
      })
      .filter((batch) => !batch.deactivatedDate)

    if (req.query.showError === 'yes') {

      if (!data.batchNumber) {
        error = {
          code: "required",
          href: "#batch-number-1"
        }
      }
    }

    res.render('record-vaccinations/batch', {
      batches,
      error
    })
  })

  router.get('/record-vaccinations/location', (req, res) => {
    let errors = []
    let locationType = req.session.data.locationType

    const careHomes = req.session.data.allOrganisations.filter((organisation) => organisation.type === "Care home")

    if (req.query.showErrors === "yes") {
      if (!locationType) {
        errors.push({
          code: "required",
          href: "#location-type-1"
        })
      }
    }

    res.render('record-vaccinations/location', {
      errors,
      careHomes
    })
  })

  router.post('/record-vaccinations/answer-location', (req, res) => {

    const data = req.session.data
    let redirectPath

    if (!data.locationType) {
      redirectPath = "/record-vaccinations/location?showErrors=yes"
    } else {
      redirectPath = "/record-vaccinations/consent"
    }

    res.redirect(redirectPath)
  })

  router.post('/record-vaccinations/answer-batch', (req, res) => {

    const data = req.session.data
    const vaccineBatch = data.vaccineBatch

    const vaccineOptions = data.vaccineStock.find(function(batch) {
      return (batch.vaccineProduct === data.vaccineProduct) &&
        (batch.vaccine === data.vaccine) &&
        (batch.organisationId === data.currentOrganisationId) &&
        (batch.siteId === data.siteId)
    })
    if (!vaccineOptions) { res.redirect('/record-vaccinations'); return }

    let redirectPath

    if (vaccineBatch === "add-new") {
      redirectPath = "/record-vaccinations/add-batch"
    } else if (!vaccineBatch) {
      redirectPath = "/record-vaccinations/batch?showError=yes"
    } else if (isFluVaccine(data.vaccine) && isPatientUnderNine(data)) {
      data.vaccineDose = ""
      redirectPath = "/record-vaccinations/dose"
    } else if (["COVID-19", "RSV", "pertussis", "MenACWY"].includes(data.vaccine) || isFluVaccine(data.vaccine)) {
      data.vaccineDose = ""
      redirectPath = "/record-vaccinations/eligibility"
    } else if (["6-in-1", "MenB", "MMRV", "pneumococcal", "HPV", "MMR", "Td/IPV", "shingles"].includes(data.vaccine)) {
      data.showError = "no"
      redirectPath = "/record-vaccinations/dose"
    } else if (data.repeatVaccination === "yes") {
      redirectPath = "/record-vaccinations/review-previous"
    } else {
      redirectPath = "/record-vaccinations/consent"
    }
    res.redirect(redirectPath)
  })

  // START: answer-dose

  router.post('/record-vaccinations/answer-dose', (req, res) => {

    const data = req.session.data
    const vaccineDose = data.vaccineDose

    let redirectPath

    if (!vaccineDose) {
      redirectPath = "/record-vaccinations/dose?showError=yes"
    } else if (["flu", "flu (London service)", "pneumococcal"].includes(data.vaccine)) {
      redirectPath = "/record-vaccinations/eligibility"
    } else if (data.repeatVaccination === "yes") {
      redirectPath = "/record-vaccinations/review-previous"
    } else {
      redirectPath = "/record-vaccinations/consent"
    }
    res.redirect(redirectPath)
  })

  // END: answer-dose

  router.get('/record-vaccinations/add-batch', (req, res) => {
    const data = req.session.data
    let errors = []
    let batchNumberError, expiryDateError

    if (req.query.showErrors === 'yes') {

      if (data.newBatchNumber === '') {
        batchNumberError = {
          code: "required",
          href: "#batch-number"
        }
        errors.push(batchNumberError)
      }
      if (data.newBatchExpiryDate?.day === '' || data.newBatchExpiryDate?.month === '' || data.newBatchExpiryDate?.year === '') {
        expiryDateError = {
          code: "required",
          href: "#batch-expiry-date-day"
        }
        errors.push(expiryDateError)
      }
    }

    res.render('record-vaccinations/add-batch', {
      errors,
      batchNumberError,
      expiryDateError
    })
  })

  router.get('/record-vaccinations/answer-add-batch', (req, res) => {
    const data = req.session.data
    let nextPage

    if (data.newBatchNumber === '' || data.newBatchExpiryDate?.day === '' || data.newBatchExpiryDate?.month === '' || data.newBatchExpiryDate?.year === '') {
      nextPage = "/record-vaccinations/add-batch?showErrors=yes"
    } else if (isFluVaccine(data.vaccine) && isPatientUnderNine(data)) {
      nextPage = "/record-vaccinations/dose"
    } else if (isFluVaccine(data.vaccine) || ["COVID-19", "RSV", "pertussis", "pneumococcal"].includes(data.vaccine)) {
      data.vaccineDose = ""
      nextPage = "/record-vaccinations/eligibility"
    } else {
      nextPage = "/record-vaccinations/patient"
    }

    res.redirect(nextPage)
  })

  router.get('/record-vaccinations/consent', (req, res) => {
    let errors = []
    let consentError, consentClinicianError, consentAttorneyError, consentParentError, consentAdvocateError, consentDeputyError, consentAttorneyRelationshipError, consentDeputyRelationshipError
    const data = req.session.data
    const consent = data.consent
    const consentClinicianName = data.consentClinicianName
    const consentAttorneyName = data.consentAttorneyName
    const consentParentName = data.consentParentName
    const consentAdvocateName = data.consentAdvocateName
    const consentDeputyName = data.consentDeputyName
    const consentDeputyRelationship = data.consentDeputyRelationship
    const consentAttorneyRelationship = data.consentAttorneyRelationship

    if (req.query.showErrors === 'yes') {
      if (!consent) {
        consentError = {
          code: "required",
          href: "#consent-1"
        }
        errors.push(consentError)
      } else if (consent === "Clinician acting in the patient’s best interests" && consentClinicianName === '') {

        consentClinicianError = {
          code: "required",
          href: "#consent-clinician-name"
        }
        errors.push(consentClinicianError)
      } else if (consent === "Person with lasting power of attorney for health and welfare") {

        if (consentAttorneyName === '') {
          consentAttorneyError = {
            code: "required",
            href: "#consent-attorney-name"
          }
          errors.push(consentAttorneyError)
        }

        if (consentAttorneyRelationship === '') {
          consentAttorneyRelationshipError = {
            code: "required",
            href: "#consent-attorney-relationship"
          }
          errors.push(consentAttorneyRelationshipError)
        }

      } else if (consent === "Parent or guardian" && consentParentName === '') {

        consentParentError = {
          code: "required",
          href: "#consent-parent-name"
        }
        errors.push(consentParentError)
      } else if (consent === "Mental capacity advocate" && consentAdvocateName === '') {

        consentAdvocateError = {
          code: "required",
          href: "#consent-advocate-name"
        }
        errors.push(consentAdvocateError)
      } else if (consent === "Court appointed deputy") {

        if (consentDeputyName === '') {
          consentDeputyError = {
            code: "required",
            href: "#consent-deputy-name"
          }
          errors.push(consentDeputyError)
        }

        if (consentDeputyRelationship === '') {
          consentDeputyRelationshipError = {
            code: "required",
            href: "#consent-deputy-relationship"
          }
          errors.push(consentDeputyRelationshipError)
        }

      }
    }

    res.render('record-vaccinations/consent', {
      errors, consentError, consentClinicianError, consentAttorneyError, consentParentError, consentAdvocateError, consentDeputyError, consentAttorneyRelationshipError, consentDeputyRelationshipError
    })
  })

  router.post('/record-vaccinations/answer-consent', (req, res) => {
    const data = req.session.data
    const consent = data.consent
    const consentClinicianName = data.consentClinicianName
    const consentAttorneyName = data.consentAttorneyName
    const consentParentName = data.consentParentName
    const consentAdvocateName = data.consentAdvocateName
    const consentDeputyName = data.consentDeputyName
    const consentDeputyRelationship = data.consentDeputyRelationship
    const consentAttorneyRelationship = data.consentAttorneyRelationship

    const vaccineProduct = data.vaccines.find((vaccine) => vaccine.name === data.vaccine)?.products.find((vaccineProduct) => vaccineProduct.name === data.vaccineProduct)

    if (
      (consent === "patient") ||
      (consent === "Clinician acting in the patient’s best interests" && consentClinicianName != '') ||
      (consent === "Person with lasting power of attorney for health and welfare" && consentAttorneyName != '' && consentAttorneyRelationship != '') ||
      (consent === "Parent or guardian" && consentParentName != '') ||
      (consent === "Independent mental capacity advocate" && consentAdvocateName != '') ||
      (consent === "Court appointed deputy" && consentDeputyName != '' && consentDeputyRelationship != "")
    ) {

      if (vaccineProduct?.type === "nasal spray") {
        res.redirect('/record-vaccinations/dose-amount')
      } else {
        res.redirect('/record-vaccinations/injection-site')
      }

    } else {
      res.redirect('/record-vaccinations/consent?showErrors=yes')
    }

  })

  router.get('/record-vaccinations/injection-site', (req, res) => {
    const data = req.session.data
    const injectionSite = data.injectionSite
    const otherInjectionSite = data.otherInjectionSite

    let errors = []
    let injectionSiteError, otherInjectionSiteError

    if (req.query.showErrors === "yes") {

      if (!injectionSite) {
        injectionSiteError = {
          code: "required",
          href: "#injection-site-1"
        }
        errors.push(injectionSiteError)
      } else if (injectionSite === "other" && !otherInjectionSite) {
        otherInjectionSiteError = {
          code: "required",
          href: "#other-injection-site-1"
        }
        errors.push(otherInjectionSiteError)
      }

    }

    res.render('record-vaccinations/injection-site', {
      errors,
      injectionSiteError,
      otherInjectionSiteError
    })
  })

  router.get('/record-vaccinations/check', (req, res) => {
    const data = req.session.data
    const vaccinator = data.users.find((user) => user.id === data.vaccinatorId)

    let careHome

    // Get the details of the vaccine product
    const vaccineProduct = data.vaccines.find((vaccine) => vaccine.name === data.vaccine)?.products.find((vaccineProduct) => vaccineProduct.name === data.vaccineProduct)

    if (data.locationType === "Care home") {
      careHome = data.allOrganisations.find((organisation) => organisation.id === data.careHomeId)
    }

    res.render('record-vaccinations/check', {
      vaccinator,
      vaccineProduct,
      careHome
    })
  })

  router.get('/record-vaccinations/review-previous', (req, res) => {
    const data = req.session.data
    const vaccinator = data.users.find((user) => user.id === data.vaccinatorId)

    res.render('record-vaccinations/review-previous', {
      vaccinator
    })
  })


  router.post('/record-vaccinations/answer-injection-site', (req, res) => {
    const data = req.session.data
    const injectionSite = data.injectionSite
    const otherInjectionSite = data.otherInjectionSite
    let redirectPath = "/record-vaccinations/check"


    if (!injectionSite || (injectionSite === "other" && !otherInjectionSite)) {
      redirectPath = "/record-vaccinations/injection-site?showErrors=yes"
    }

    res.redirect(redirectPath)
  })

  router.get('/record-vaccinations/dose-amount', (req, res) => {
    const data = req.session.data
    const doseAmount = data.doseAmount

    let errors = []
    let doseAmountError

    if (req.query.showErrors === "yes") {

      if (!doseAmount || doseAmount === "") {
        doseAmountError = {
          code: "required",
          href: "#dose-amount"
        }
        errors.push(doseAmountError)
      }
    }

    res.render('record-vaccinations/dose-amount', {
      errors,
      doseAmountError
    })
  })

  router.post('/record-vaccinations/answer-dose-amount', (req, res) => {
    const data = req.session.data
    const doseAmount = data.doseAmount

    if (doseAmount && doseAmount != "") {
      res.redirect("/record-vaccinations/check")
    } else {

      // Redirect back to the question and show an error
      res.redirect("/record-vaccinations/dose-amount?showErrors=yes")
    }
  })

}
