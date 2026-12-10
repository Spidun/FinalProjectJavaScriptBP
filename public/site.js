const menuDiv = document.querySelector('#menu')
const eventsList = document.querySelector('#events')
const eventDiv = document.querySelector('#event')
const menuForm = document.querySelector('#menuForm')
const eventForm = document.querySelector('#eventForm')

const loadMenu = async () => {
    const result = await fetch('/api/v1/menu')
    const menu = await result.json()
    menuDiv.innerHTML = ''
    menu.forEach(item => {
        menuDiv.innerHTML += `
            <div class="card">
                <img src="${item.image}" alt="${item.name}">
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <p class="price">$${Number(item.price).toFixed(2)}</p>
            </div>`
    })
}

const loadEvents = async () => {
    const result = await fetch('/api/v1/events')
    const events = await result.json()
    eventsList.innerHTML = ''
    events.forEach(event => {
        eventsList.innerHTML += `<li><a href="/event/${event._id}">${event.name}</a> - ${event.date}</li>`
    })
}

const loadEvent = async () => {
    const { pathname } = window.location
    const [, , id] = pathname.split('/')
    const result = await fetch(`/api/v1/events/${id}`)
    const event = await result.json()
    if (event.error) {
        eventDiv.textContent = event.error.message
        return
    }
    eventDiv.innerHTML = `
        <h1>${event.name}</h1>
        <p><strong>Location:</strong> ${event.location}</p>
        <p><strong>Date:</strong> ${event.date}</p>
        <p><strong>Time:</strong> ${event.time}</p>`
}

const addItem = async (url, data, form) => {
    const result = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    const { acknowledged } = await result.json()
    form.querySelector('.msg').textContent = acknowledged ? 'Added!' : 'Could not add'
    if (acknowledged) form.reset()
}

if (menuDiv) loadMenu()
if (eventsList) loadEvents()
if (eventDiv) loadEvent()

if (menuForm) {
    menuForm.addEventListener('submit', e => {
        e.preventDefault()
        const name = document.querySelector('#menuName').value
        const description = document.querySelector('#menuDescription').value
        const price = document.querySelector('#menuPrice').value
        const image = document.querySelector('#menuImage').value
        addItem('/api/v1/menu', { name, description, price, image }, menuForm)
    })
}

if (eventForm) {
    eventForm.addEventListener('submit', e => {
        e.preventDefault()
        const name = document.querySelector('#eventName').value
        const location = document.querySelector('#eventLocation').value
        const date = document.querySelector('#eventDate').value
        const time = document.querySelector('#eventTime').value
        addItem('/api/v1/events', { name, location, date, time }, eventForm)
    })
}
