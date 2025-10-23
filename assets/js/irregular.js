/**
 * Roozegaar API - Persian Calendar & Events Service
 * @version 1.0.0
 * @copyright (c) 2024 Mehdi Dimyadi
 * @license MIT - https://github.com/MEHDIMYADI
 * @author Mehdi Dimyadi
 * @website https://dimyadi.ir
 * @repository https://github.com/MEHDIMYADI/roozegaar-api
 *
 * Description: JavaScript implementation for Roozegaar API
 * Features: Persian date conversion, holiday calculations, event management
 */
// --- Helper Functions ---
function getWeekday(gy, gm, gd) {
    return new Date(gy, gm - 1, gd).getDay(); // 0=Sunday ... 6=Saturday
}

function getNthWeekdayOfMonth(year, month, weekday, n) {
    const firstDay = new Date(year, month - 1, 1);
    const firstWeekday = firstDay.getDay();
    const offset = (7 + weekday - firstWeekday) % 7;
    const date = 1 + offset + 7 * (n - 1);
    return new Date(year, month - 1, date);
}

function getEasterDate(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
}

// --- Main Processor ---
async function getIrregularEvents(jsonData, calendar, year, lang = "fa") {
    const events = [];
    const floating = jsonData.calendar_events?.[calendar]?.floating_events || [];
    
    for (const e of floating) {
        let result = null;
        switch (e.rule) {
            // 🔹 Persian Calendar
            case "last_wednesday_of_year":
                {
                    const maxDay = jalaali.isLeapJalaaliYear(year) ? 30 : 29;
                    for (let d = maxDay; d > maxDay - 7; d--) {
                        const g = jalaali.toGregorian(year, 12, d);
                        if (getWeekday(g.gy, g.gm, g.gd) === 3) {
                            result = { month: 12, day: d };
                            break;
                        }
                    }
                    break;
                }
            case "yalda":
                {
                    // Yalda Night: Winter solstice (Dec 21/22) -> Persian date
                    const gYear = year + 621; // Persian to Gregorian year conversion
                    const solsticeDate = new Date(Date.UTC(gYear, 11, 21)); // Dec 21 UTC
                    const gy = solsticeDate.getUTCFullYear();
                    const gm = solsticeDate.getUTCMonth() + 1;
                    const gd = solsticeDate.getUTCDate();
                    const persian = jalaali.toJalaali(gy, gm, gd);
                    result = { month: persian.jm, day: persian.jd };
                    break;
                }
                
            // 🔹 Gregorian Calendar
            case "easter":
                {
                    const easter = getEasterDate(year);
                    result = { month: easter.getMonth() + 1, day: easter.getDate() };
                    break;
                }
            case "mothers_day_gregorian":
                {
                    const md = getNthWeekdayOfMonth(year, 5, 0, 2); // 2nd Sunday of May
                    result = { month: 5, day: md.getDate() };
                    break;
                }
            case "fathers_day_gregorian":
                {
                    const fd = getNthWeekdayOfMonth(year, 6, 0, 3); // 3rd Sunday of June
                    result = { month: 6, day: fd.getDate() };
                    break;
                }
            case "thanksgiving_usa":
                {
                    const thanksgiving = getNthWeekdayOfMonth(year, 11, 4, 4); // 4th Thursday of Nov
                    result = { month: 11, day: thanksgiving.getDate() };
                    break;
                }
            case "labor_day_usa":
                {
                    const laborDay = getNthWeekdayOfMonth(year, 9, 1, 1); // 1st Monday of Sep
                    result = { month: 9, day: laborDay.getDate() };
                    break;
                }
            case "black_friday":
                {
                    const thanksgiving = getNthWeekdayOfMonth(year, 11, 4, 4);
                    const blackFriday = new Date(thanksgiving);
                    blackFriday.setDate(blackFriday.getDate() + 1);
                    result = { 
                        month: blackFriday.getMonth() + 1, 
                        day: blackFriday.getDate() 
                    };
                    break;
                }
            case "cyber_monday":
                {
                    const thanksgiving = getNthWeekdayOfMonth(year, 11, 4, 4);
                    const cyberMonday = new Date(thanksgiving);
                    cyberMonday.setDate(cyberMonday.getDate() + 4);
                    result = { 
                        month: cyberMonday.getMonth() + 1, 
                        day: cyberMonday.getDate() 
                    };
                    break;
                }
            default:
                console.warn("⚠️ Unknown rule:", e.rule);
        }
        
        if (result) {
            events.push({
                title: e[`title_${lang}`] || e.title_fa,
                description: e[`description_${lang}`] || e.description_fa,
                is_holiday: e.is_holiday || false,
                priority: e.priority || 0,
                type: "floating",
                month: result.month,
                day: result.day,
                rule: e.rule,
            });
        }
    }
    return events;
}

// --- Auto-run (Browser use) ---
(async function() {
    const urlParams = new URLSearchParams(window.location.search);
    const calendar = urlParams.get("calendar") || "persian";
    const lang = urlParams.get("lang") || "fa";
    const dateParam = urlParams.get("date");
    let year;
    
    if (dateParam) {
        year = parseInt(dateParam.split(/[\/\-]/)[0]);
    } else {
        const now = new Date();
        year = calendar === "persian" 
            ? jalaali.toJalaali(now.getFullYear(), now.getMonth() + 1, now.getDate()).jy 
            : now.getFullYear();
    }
    
    try {
        const response = await fetch("../assets/data/events.json");
        const jsonData = await response.json();
        const irregulars = await getIrregularEvents(jsonData, calendar, year, lang);
        
        const result = {
            success: true,
            calendar,
            year,
            language: lang,
            events: irregulars,
            count: irregulars.length,
            holidays: irregulars.filter(e => e.is_holiday).length,
        };
        
        document.body.innerHTML = `<pre>${JSON.stringify(result, null, 2)}</pre>`;
        return result;
    } catch (error) {
        const errorResult = {
            error: "خطا در دریافت داده‌ها",
            message: error.message,
        };
        document.body.innerHTML = `<pre>${JSON.stringify(errorResult, null, 2)}</pre>`;
        return errorResult;
    }
})();