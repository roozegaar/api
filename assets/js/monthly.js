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
const yearMonth = urlParams.get('yearMonth');
const lang = urlParams.get('lang') || 'fa';
// --- Main Processor ---
async function getMonthlyEvents() {
	if(!yearMonth) {
		const errorResult = {
			error: 'پارامتر yearMonth الزامی است',
			example: '?calendar=persian&yearMonth=1404/01&lang=fa'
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
		const [year, month] = yearMonth.split('/').map(Number);
		const monthlyEvents = calendarData.fixed_events.filter(event => event.month === month);
		const eventsByDay = {};
		monthlyEvents.forEach(event => {
			const day = event.day;
			if(!eventsByDay[day]) {
				eventsByDay[day] = [];
			}
			eventsByDay[day].push({
				title: event[`title_${lang}`] || event.title_fa,
				description: event[`description_${lang}`] || event.description_fa,
				is_holiday: event.is_holiday,
				priority: event.priority,
				type: 'fixed'
			});
		});
		const result = {
			success: true,
			calendar: calendar,
			yearMonth: yearMonth,
			language: lang,
			events_by_day: eventsByDay,
			total_events: monthlyEvents.length,
			total_holidays: monthlyEvents.filter(event => event.is_holiday).length,
			days_with_events: Object.keys(eventsByDay).length
		};
		return outputResult(result);
	} catch(error) {
		return outputResult({
			error: 'خطا در دریافت داده‌ها',
			message: error.message
		});
	}
}

/**
 * خروجی‌دهنده هوشمند
 * اگر در مرورگر باز شده → در صفحه نمایش بده
 * اگر از fetch صدا زده شده → فقط JSON برگردون
 */
function outputResult(obj) {
    const json = JSON.stringify(obj, null, 2);
    const isDirect = window.top === window && !window.opener;

    if (isDirect) {
        // در مرورگر مستقیم باز شده
        document.body.innerHTML = `<pre>${json}</pre>`;
    } else {
        // از طریق fetch یا iframe صدا زده شده → فقط JSON
        document.open();
        document.write(json);
        document.close();
    }

    return obj;
}

// اجرای تابع
getMonthlyEvents();
