// Which of the day's three prayers stands in the middle, said before the first paint (2.1, N25).
//
// The website draws the page without knowing the reader's clock. This script stands beside the three, reads the clock and
// whether the reader has a rule of their own, and lights the right one in the first frame; the component says the same
// when it wakes (components/prayers/home/Trip.tsx). The apps draw the page on the device and have no need of it.
// lib/prayers/__tests__/trip.test.ts runs it for every hour against the component's own answer.

import { MY_RULE_KEY } from "@/lib/prayers/myRule";
import { EVENING_FROM_HOUR, MIDDAY_FROM_HOUR, MORNING_FROM_HOUR } from "@/lib/prayers/ruleForHour";

export const TRIP_MARK = "data-trip";

export const TRIP_PAINT = `(function(){var h=new Date().getHours(),p=h>=${EVENING_FROM_HOUR}||h<${MORNING_FROM_HOUR}?"evening":h<${MIDDAY_FROM_HOUR}?"morning":"midday";try{var r=JSON.parse(localStorage.getItem(${JSON.stringify(MY_RULE_KEY)})||"null");if(p==="midday"&&r&&r.morning&&r.morning.length)p="morning"}catch(e){}document.querySelectorAll("[${TRIP_MARK}]").forEach(function(e){e.setAttribute("data-lit",p);e.setAttribute("data-now",p)})})()`;
