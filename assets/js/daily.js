/**
 * Roozegaar API - Persian Calendar & Events Service
 * @version 1.0.0
 * @copyright (c) 2024 Mehdi Dimyadi - All rights reserved
 * @license MIT - https://github.com/MEHDIMYADI
 * @author Mehdi Dimyadi <mahdi2006d@gmail.com>
 * @website https://dimyadi.ir
 * @repository https://github.com/MEHDIMYADI/roozegaar-api
 * 
 * Description: JavaScript implementation for Roozegaar API
 * Features: Persian date conversion, holiday calculations, event management
 * 
 * Usage: 
 * - Personal and commercial use allowed with attribution
 * - Modification and distribution require permission
 * - No warranty for calendar accuracy
 */
// --- URL parameters ---
const urlParams = new URLSearchParams(window.location.search);
const calendar = urlParams.get('calendar') || 'persian';
const date = urlParams.get('date');
const lang = urlParams.get('lang') || 'fa';
// --- Main Processor ---
async function getDailyEvents() {
	if(!date) {
		const errorResult = {
			error: 'پارامتر date الزامی است',
			example: '?calendar=persian&date=1404/01/01&lang=fa'
		};
		document.body.innerHTML = `<pre>${JSON.stringify(errorResult, null, 2)}</pre>`;
		return errorResult;
	}
	try {
		const response = await fetch('../assets/data/events.json');
		const data = await response.json();
		const calendarData = data.calendar_events[calendar];
		if(!calendarData) {
			const errorResult = {
				error: 'تقویم مورد نظر یافت نشد',
				supported_calendars: ['persian', 'gregorian', 'hijri']
			};
			document.body.innerHTML = `<pre>${JSON.stringify(errorResult, null, 2)}</pre>`;
			return errorResult;
		}
		const [year, month, day] = date.split('/').map(Number);
		const fixedEvents = calendarData.fixed_events.filter(event => event.month === month && event.day === day);
		const events = fixedEvents.map(event => ({
			title: event[`title_${lang}`] || event.title_fa,
			description: event[`description_${lang}`] || event.description_fa,
			is_holiday: event.is_holiday,
			priority: event.priority,
			type: 'fixed'
		}));
		const result = {
			success: true,
			calendar: calendar,
			date: date,
			language: lang,
			events: events,
			count: events.length,
			holidays: events.filter(event => event.is_holiday).length
		};
		document.body.innerHTML = `<pre>${JSON.stringify(result, null, 2)}</pre>`;
		return result;
	} catch(error) {
		const errorResult = {
			error: 'خطا در دریافت داده‌ها',
			message: error.message
		};
		document.body.innerHTML = `<pre>${JSON.stringify(errorResult, null, 2)}</pre>`;
		return errorResult;
	}
}
// اجرای تابع
getDailyEvents();