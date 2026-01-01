class CalendarApp {
    constructor() {
        this.currentDate = new Date();
        this.events = this.loadEvents();
        this.init();
    }

    init() {
        this.renderCalendar();
        this.attachEventListeners();
    }

    loadEvents() {
        const stored = localStorage.getItem('calendarEvents');
        return stored ? JSON.parse(stored) : [];
    }

    saveEvents() {
        localStorage.setItem('calendarEvents', JSON.stringify(this.events));
    }

    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();

        document.getElementById('monthYear').textContent =
            `${this.getMonthName(month)} ${year}`;

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();

        const calendarDays = document.getElementById('calendarDays');
        calendarDays.innerHTML = '';

        const today = new Date();
        const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

        for (let i = firstDay - 1; i >= 0; i--) {
            const day = daysInPrevMonth - i;
            const dayElement = this.createDayElement(day, true, year, month - 1);
            calendarDays.appendChild(dayElement);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const isToday = isCurrentMonth && day === today.getDate();
            const dayElement = this.createDayElement(day, false, year, month, isToday);
            calendarDays.appendChild(dayElement);
        }

        const remainingCells = 42 - (firstDay + daysInMonth);
        for (let day = 1; day <= remainingCells; day++) {
            const dayElement = this.createDayElement(day, true, year, month + 1);
            calendarDays.appendChild(dayElement);
        }
    }

    createDayElement(day, isOtherMonth, year, month, isToday = false) {
        const dayElement = document.createElement('div');
        dayElement.className = 'day';
        dayElement.textContent = day;

        if (isOtherMonth) {
            dayElement.classList.add('other-month');
        }

        if (isToday) {
            dayElement.classList.add('today');
        }

        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const hasEvents = this.events.some(event => event.date === dateStr);

        if (hasEvents) {
            dayElement.classList.add('has-events');
        }

        dayElement.addEventListener('click', () => {
            this.showEventDetails(dateStr, year, month, day);
        });

        return dayElement;
    }

    getMonthName(month) {
        const months = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
        return months[month];
    }

    attachEventListeners() {
        document.getElementById('prevMonth').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.renderCalendar();
        });

        document.getElementById('nextMonth').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.renderCalendar();
        });

        document.getElementById('addEventBtn').addEventListener('click', () => {
            this.openAddEventModal();
        });

        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal('eventModal');
        });

        document.querySelector('.close-details').addEventListener('click', () => {
            this.closeModal('eventDetailsModal');
        });

        document.getElementById('eventForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addEvent();
        });

        window.addEventListener('click', (e) => {
            const eventModal = document.getElementById('eventModal');
            const detailsModal = document.getElementById('eventDetailsModal');
            if (e.target === eventModal) {
                this.closeModal('eventModal');
            }
            if (e.target === detailsModal) {
                this.closeModal('eventDetailsModal');
            }
        });
    }

    openAddEventModal() {
        const modal = document.getElementById('eventModal');
        modal.classList.add('active');

        const today = new Date().toISOString().split('T')[0];
        document.getElementById('eventDate').value = today;
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.remove('active');
        if (modalId === 'eventModal') {
            document.getElementById('eventForm').reset();
        }
    }

    addEvent() {
        const title = document.getElementById('eventTitle').value.trim();
        const date = document.getElementById('eventDate').value;
        const time = document.getElementById('eventTime').value;
        const description = document.getElementById('eventDescription').value.trim();

        if (!title || !date) {
            alert('Please fill in required fields');
            return;
        }

        const event = {
            id: Date.now(),
            title,
            date,
            time,
            description
        };

        this.events.push(event);
        this.saveEvents();
        this.renderCalendar();
        this.closeModal('eventModal');

        alert('Event added successfully!');
    }

    showEventDetails(dateStr, year, month, day) {
        const dayEvents = this.events.filter(event => event.date === dateStr);

        const modal = document.getElementById('eventDetailsModal');
        const detailsDate = document.getElementById('detailsDate');
        const eventsList = document.getElementById('eventsList');

        detailsDate.textContent = `Events for ${this.getMonthName(month)} ${day}, ${year}`;

        if (dayEvents.length === 0) {
            eventsList.innerHTML = '<p style="color: #999; text-align: center;">No events for this day</p>';
        } else {
            eventsList.innerHTML = dayEvents.map(event => `
                <div class="event-item">
                    <h3>${event.title}</h3>
                    ${event.time ? `<p><strong>Time:</strong> ${event.time}</p>` : ''}
                    ${event.description ? `<p><strong>Description:</strong> ${event.description}</p>` : ''}
                    <button onclick="app.deleteEvent(${event.id})">Delete Event</button>
                </div>
            `).join('');
        }

        modal.classList.add('active');
    }

    deleteEvent(eventId) {
        if (confirm('Are you sure you want to delete this event?')) {
            this.events = this.events.filter(event => event.id !== eventId);
            this.saveEvents();
            this.renderCalendar();
            this.closeModal('eventDetailsModal');
            alert('Event deleted successfully!');
        }
    }
}

const app = new CalendarApp();
