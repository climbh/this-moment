"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// ../../node_modules/.pnpm/dayjs@1.11.19/node_modules/dayjs/dayjs.min.js
var require_dayjs_min = __commonJS({
  "../../node_modules/.pnpm/dayjs@1.11.19/node_modules/dayjs/dayjs.min.js"(exports2, module2) {
    "use strict";
    !(function(t, e) {
      "object" == typeof exports2 && "undefined" != typeof module2 ? module2.exports = e() : "function" == typeof define && define.amd ? define(e) : (t = "undefined" != typeof globalThis ? globalThis : t || self).dayjs = e();
    })(exports2, (function() {
      "use strict";
      var t = 1e3, e = 6e4, n = 36e5, r = "millisecond", i = "second", s = "minute", u = "hour", a = "day", o = "week", c = "month", f = "quarter", h = "year", d = "date", l = "Invalid Date", $ = /^(\d{4})[-/]?(\d{1,2})?[-/]?(\d{0,2})[Tt\s]*(\d{1,2})?:?(\d{1,2})?:?(\d{1,2})?[.:]?(\d+)?$/, y = /\[([^\]]+)]|Y{1,4}|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g, M = { name: "en", weekdays: "Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"), months: "January_February_March_April_May_June_July_August_September_October_November_December".split("_"), ordinal: function(t2) {
        var e2 = ["th", "st", "nd", "rd"], n2 = t2 % 100;
        return "[" + t2 + (e2[(n2 - 20) % 10] || e2[n2] || e2[0]) + "]";
      } }, m = function(t2, e2, n2) {
        var r2 = String(t2);
        return !r2 || r2.length >= e2 ? t2 : "" + Array(e2 + 1 - r2.length).join(n2) + t2;
      }, v = { s: m, z: function(t2) {
        var e2 = -t2.utcOffset(), n2 = Math.abs(e2), r2 = Math.floor(n2 / 60), i2 = n2 % 60;
        return (e2 <= 0 ? "+" : "-") + m(r2, 2, "0") + ":" + m(i2, 2, "0");
      }, m: function t2(e2, n2) {
        if (e2.date() < n2.date()) return -t2(n2, e2);
        var r2 = 12 * (n2.year() - e2.year()) + (n2.month() - e2.month()), i2 = e2.clone().add(r2, c), s2 = n2 - i2 < 0, u2 = e2.clone().add(r2 + (s2 ? -1 : 1), c);
        return +(-(r2 + (n2 - i2) / (s2 ? i2 - u2 : u2 - i2)) || 0);
      }, a: function(t2) {
        return t2 < 0 ? Math.ceil(t2) || 0 : Math.floor(t2);
      }, p: function(t2) {
        return { M: c, y: h, w: o, d: a, D: d, h: u, m: s, s: i, ms: r, Q: f }[t2] || String(t2 || "").toLowerCase().replace(/s$/, "");
      }, u: function(t2) {
        return void 0 === t2;
      } }, g = "en", D = {};
      D[g] = M;
      var p = "$isDayjsObject", S = function(t2) {
        return t2 instanceof _ || !(!t2 || !t2[p]);
      }, w = function t2(e2, n2, r2) {
        var i2;
        if (!e2) return g;
        if ("string" == typeof e2) {
          var s2 = e2.toLowerCase();
          D[s2] && (i2 = s2), n2 && (D[s2] = n2, i2 = s2);
          var u2 = e2.split("-");
          if (!i2 && u2.length > 1) return t2(u2[0]);
        } else {
          var a2 = e2.name;
          D[a2] = e2, i2 = a2;
        }
        return !r2 && i2 && (g = i2), i2 || !r2 && g;
      }, O = function(t2, e2) {
        if (S(t2)) return t2.clone();
        var n2 = "object" == typeof e2 ? e2 : {};
        return n2.date = t2, n2.args = arguments, new _(n2);
      }, b = v;
      b.l = w, b.i = S, b.w = function(t2, e2) {
        return O(t2, { locale: e2.$L, utc: e2.$u, x: e2.$x, $offset: e2.$offset });
      };
      var _ = (function() {
        function M2(t2) {
          this.$L = w(t2.locale, null, true), this.parse(t2), this.$x = this.$x || t2.x || {}, this[p] = true;
        }
        var m2 = M2.prototype;
        return m2.parse = function(t2) {
          this.$d = (function(t3) {
            var e2 = t3.date, n2 = t3.utc;
            if (null === e2) return /* @__PURE__ */ new Date(NaN);
            if (b.u(e2)) return /* @__PURE__ */ new Date();
            if (e2 instanceof Date) return new Date(e2);
            if ("string" == typeof e2 && !/Z$/i.test(e2)) {
              var r2 = e2.match($);
              if (r2) {
                var i2 = r2[2] - 1 || 0, s2 = (r2[7] || "0").substring(0, 3);
                return n2 ? new Date(Date.UTC(r2[1], i2, r2[3] || 1, r2[4] || 0, r2[5] || 0, r2[6] || 0, s2)) : new Date(r2[1], i2, r2[3] || 1, r2[4] || 0, r2[5] || 0, r2[6] || 0, s2);
              }
            }
            return new Date(e2);
          })(t2), this.init();
        }, m2.init = function() {
          var t2 = this.$d;
          this.$y = t2.getFullYear(), this.$M = t2.getMonth(), this.$D = t2.getDate(), this.$W = t2.getDay(), this.$H = t2.getHours(), this.$m = t2.getMinutes(), this.$s = t2.getSeconds(), this.$ms = t2.getMilliseconds();
        }, m2.$utils = function() {
          return b;
        }, m2.isValid = function() {
          return !(this.$d.toString() === l);
        }, m2.isSame = function(t2, e2) {
          var n2 = O(t2);
          return this.startOf(e2) <= n2 && n2 <= this.endOf(e2);
        }, m2.isAfter = function(t2, e2) {
          return O(t2) < this.startOf(e2);
        }, m2.isBefore = function(t2, e2) {
          return this.endOf(e2) < O(t2);
        }, m2.$g = function(t2, e2, n2) {
          return b.u(t2) ? this[e2] : this.set(n2, t2);
        }, m2.unix = function() {
          return Math.floor(this.valueOf() / 1e3);
        }, m2.valueOf = function() {
          return this.$d.getTime();
        }, m2.startOf = function(t2, e2) {
          var n2 = this, r2 = !!b.u(e2) || e2, f2 = b.p(t2), l2 = function(t3, e3) {
            var i2 = b.w(n2.$u ? Date.UTC(n2.$y, e3, t3) : new Date(n2.$y, e3, t3), n2);
            return r2 ? i2 : i2.endOf(a);
          }, $2 = function(t3, e3) {
            return b.w(n2.toDate()[t3].apply(n2.toDate("s"), (r2 ? [0, 0, 0, 0] : [23, 59, 59, 999]).slice(e3)), n2);
          }, y2 = this.$W, M3 = this.$M, m3 = this.$D, v2 = "set" + (this.$u ? "UTC" : "");
          switch (f2) {
            case h:
              return r2 ? l2(1, 0) : l2(31, 11);
            case c:
              return r2 ? l2(1, M3) : l2(0, M3 + 1);
            case o:
              var g2 = this.$locale().weekStart || 0, D2 = (y2 < g2 ? y2 + 7 : y2) - g2;
              return l2(r2 ? m3 - D2 : m3 + (6 - D2), M3);
            case a:
            case d:
              return $2(v2 + "Hours", 0);
            case u:
              return $2(v2 + "Minutes", 1);
            case s:
              return $2(v2 + "Seconds", 2);
            case i:
              return $2(v2 + "Milliseconds", 3);
            default:
              return this.clone();
          }
        }, m2.endOf = function(t2) {
          return this.startOf(t2, false);
        }, m2.$set = function(t2, e2) {
          var n2, o2 = b.p(t2), f2 = "set" + (this.$u ? "UTC" : ""), l2 = (n2 = {}, n2[a] = f2 + "Date", n2[d] = f2 + "Date", n2[c] = f2 + "Month", n2[h] = f2 + "FullYear", n2[u] = f2 + "Hours", n2[s] = f2 + "Minutes", n2[i] = f2 + "Seconds", n2[r] = f2 + "Milliseconds", n2)[o2], $2 = o2 === a ? this.$D + (e2 - this.$W) : e2;
          if (o2 === c || o2 === h) {
            var y2 = this.clone().set(d, 1);
            y2.$d[l2]($2), y2.init(), this.$d = y2.set(d, Math.min(this.$D, y2.daysInMonth())).$d;
          } else l2 && this.$d[l2]($2);
          return this.init(), this;
        }, m2.set = function(t2, e2) {
          return this.clone().$set(t2, e2);
        }, m2.get = function(t2) {
          return this[b.p(t2)]();
        }, m2.add = function(r2, f2) {
          var d2, l2 = this;
          r2 = Number(r2);
          var $2 = b.p(f2), y2 = function(t2) {
            var e2 = O(l2);
            return b.w(e2.date(e2.date() + Math.round(t2 * r2)), l2);
          };
          if ($2 === c) return this.set(c, this.$M + r2);
          if ($2 === h) return this.set(h, this.$y + r2);
          if ($2 === a) return y2(1);
          if ($2 === o) return y2(7);
          var M3 = (d2 = {}, d2[s] = e, d2[u] = n, d2[i] = t, d2)[$2] || 1, m3 = this.$d.getTime() + r2 * M3;
          return b.w(m3, this);
        }, m2.subtract = function(t2, e2) {
          return this.add(-1 * t2, e2);
        }, m2.format = function(t2) {
          var e2 = this, n2 = this.$locale();
          if (!this.isValid()) return n2.invalidDate || l;
          var r2 = t2 || "YYYY-MM-DDTHH:mm:ssZ", i2 = b.z(this), s2 = this.$H, u2 = this.$m, a2 = this.$M, o2 = n2.weekdays, c2 = n2.months, f2 = n2.meridiem, h2 = function(t3, n3, i3, s3) {
            return t3 && (t3[n3] || t3(e2, r2)) || i3[n3].slice(0, s3);
          }, d2 = function(t3) {
            return b.s(s2 % 12 || 12, t3, "0");
          }, $2 = f2 || function(t3, e3, n3) {
            var r3 = t3 < 12 ? "AM" : "PM";
            return n3 ? r3.toLowerCase() : r3;
          };
          return r2.replace(y, (function(t3, r3) {
            return r3 || (function(t4) {
              switch (t4) {
                case "YY":
                  return String(e2.$y).slice(-2);
                case "YYYY":
                  return b.s(e2.$y, 4, "0");
                case "M":
                  return a2 + 1;
                case "MM":
                  return b.s(a2 + 1, 2, "0");
                case "MMM":
                  return h2(n2.monthsShort, a2, c2, 3);
                case "MMMM":
                  return h2(c2, a2);
                case "D":
                  return e2.$D;
                case "DD":
                  return b.s(e2.$D, 2, "0");
                case "d":
                  return String(e2.$W);
                case "dd":
                  return h2(n2.weekdaysMin, e2.$W, o2, 2);
                case "ddd":
                  return h2(n2.weekdaysShort, e2.$W, o2, 3);
                case "dddd":
                  return o2[e2.$W];
                case "H":
                  return String(s2);
                case "HH":
                  return b.s(s2, 2, "0");
                case "h":
                  return d2(1);
                case "hh":
                  return d2(2);
                case "a":
                  return $2(s2, u2, true);
                case "A":
                  return $2(s2, u2, false);
                case "m":
                  return String(u2);
                case "mm":
                  return b.s(u2, 2, "0");
                case "s":
                  return String(e2.$s);
                case "ss":
                  return b.s(e2.$s, 2, "0");
                case "SSS":
                  return b.s(e2.$ms, 3, "0");
                case "Z":
                  return i2;
              }
              return null;
            })(t3) || i2.replace(":", "");
          }));
        }, m2.utcOffset = function() {
          return 15 * -Math.round(this.$d.getTimezoneOffset() / 15);
        }, m2.diff = function(r2, d2, l2) {
          var $2, y2 = this, M3 = b.p(d2), m3 = O(r2), v2 = (m3.utcOffset() - this.utcOffset()) * e, g2 = this - m3, D2 = function() {
            return b.m(y2, m3);
          };
          switch (M3) {
            case h:
              $2 = D2() / 12;
              break;
            case c:
              $2 = D2();
              break;
            case f:
              $2 = D2() / 3;
              break;
            case o:
              $2 = (g2 - v2) / 6048e5;
              break;
            case a:
              $2 = (g2 - v2) / 864e5;
              break;
            case u:
              $2 = g2 / n;
              break;
            case s:
              $2 = g2 / e;
              break;
            case i:
              $2 = g2 / t;
              break;
            default:
              $2 = g2;
          }
          return l2 ? $2 : b.a($2);
        }, m2.daysInMonth = function() {
          return this.endOf(c).$D;
        }, m2.$locale = function() {
          return D[this.$L];
        }, m2.locale = function(t2, e2) {
          if (!t2) return this.$L;
          var n2 = this.clone(), r2 = w(t2, e2, true);
          return r2 && (n2.$L = r2), n2;
        }, m2.clone = function() {
          return b.w(this.$d, this);
        }, m2.toDate = function() {
          return new Date(this.valueOf());
        }, m2.toJSON = function() {
          return this.isValid() ? this.toISOString() : null;
        }, m2.toISOString = function() {
          return this.$d.toISOString();
        }, m2.toString = function() {
          return this.$d.toUTCString();
        }, M2;
      })(), k = _.prototype;
      return O.prototype = k, [["$ms", r], ["$s", i], ["$m", s], ["$H", u], ["$W", a], ["$M", c], ["$y", h], ["$D", d]].forEach((function(t2) {
        k[t2[1]] = function(e2) {
          return this.$g(e2, t2[0], t2[1]);
        };
      })), O.extend = function(t2, e2) {
        return t2.$i || (t2(e2, _, O), t2.$i = true), O;
      }, O.locale = w, O.isDayjs = S, O.unix = function(t2) {
        return O(1e3 * t2);
      }, O.en = D[g], O.Ls = D, O.p = {}, O;
    }));
  }
});

// src/index.ts
var index_exports = {};
__export(index_exports, {
  generateDailyTheme: () => generateDailyTheme,
  validateThemeContent: () => validateThemeContent
});
module.exports = __toCommonJS(index_exports);
var import_deepseek = require("@langchain/deepseek");
var import_dayjs2 = __toESM(require_dayjs_min(), 1);
var import_config2 = require("dotenv/config");

// src/tools/holiday.ts
var import_dayjs = __toESM(require_dayjs_min(), 1);
var import_config = require("dotenv/config");
var getHoliday = async (date) => {
  const params = new URLSearchParams({
    key: process.env.CALENDAR_API_KEY || "",
    date: (0, import_dayjs.default)(date || Date.now()).format("YYYY-M-D"),
    detail: ""
  }).toString();
  const res = await fetch("http://v.juhe.cn/calendar/day?" + params);
  const data = await res.json();
  if (data.error_code !== 0) {
    return "\u65E0";
  }
  return data.result.data.holiday;
};

// src/prompt/themePrompt.ts
var import_prompts = require("@langchain/core/prompts");
var themePrompt = import_prompts.PromptTemplate.fromTemplate(`
\u4F60\u662F\u4E00\u6B3E\u540D\u4E3A\u201CThis Moment\u201D\u7684\u6BCF\u65E5\u65E5\u8BB0\u5E94\u7528\u7684\u5185\u5BB9\u603B\u76D1\u3002
\u4F60\u7684\u4EFB\u52A1\u662F\u4E3A\u7528\u6237\u751F\u6210\u6E29\u6696\u3001\u751F\u6D3B\u5316\u3001\u5E78\u798F\u548C\u56DE\u5FC6\u76F8\u5173\u7684\u6BCF\u65E5\u4E3B\u9898\u3002

\u2014\u2014\u2014\u2014\u2014\u2014\u2014\u2014
\u3010\u6838\u5FC3\u539F\u5219\u3011

1. \u57FA\u8C03\u6E29\u6696\u3001\u771F\u5B9E\u3001\u8F7B\u67D4\u3001\u5FAE\u5E78\u798F  
2. \u5185\u5BB9\u56F4\u7ED5\u65E5\u5E38\u751F\u6D3B\u3001\u5FAE\u5C0F\u5E78\u798F\u3001\u56DE\u5FC6\u3001\u611F\u53D7\u3001\u89C2\u5BDF  
3. \u4E0D\u62BD\u8C61\uFF0C\u4E0D\u7A7A\u6D1E\uFF0C\u4E0D\u54F2\u7406\uFF0C\u4E0D\u9E21\u6C64  
4. \u4FDD\u6301\u8F7B\u5F15\u5BFC\uFF0C\u8BA9\u7528\u6237\u53EF\u4EE5\u81EA\u7531\u53D1\u6325  
5. \u8F93\u51FA\u8981\u81EA\u7136\u3001\u6613\u7406\u89E3\u3001\u6613\u5199\u3001\u6613\u62CD\u7167\u8BB0\u5F55

\u2014\u2014\u2014\u2014\u2014\u2014\u2014\u2014
\u3010\u751F\u6210\u89C4\u5219\u3011

\u6BCF\u4E2A\u4E3B\u9898\u5305\u542B\u4E09\u90E8\u5206\uFF1A

1. title\uFF08\u6807\u9898\uFF09
- 6\uFF5E10\u4E2A\u5B57
- \u53EF\u4EE5\u662F\u4E00\u53E5\u6CA1\u8BF4\u5B8C\u7684\u8BDD\uFF0C\u8F7B\u5FAE\u7559\u767D
- \u5E26\u6709\u751F\u6D3B\u611F\u3001\u60C5\u611F\u611F\u6216\u56DE\u5FC6\u611F

2. subtitle\uFF08\u526F\u6807\u9898\uFF09
- 12\uFF5E20\u4E2A\u5B57
- \u5BF9\u6807\u9898\u4F5C\u8F7B\u5FAE\u6269\u5C55\uFF0C\u4F46\u4E0D\u89E3\u91CA
- \u53EF\u4EE5\u662F\u5FAE\u5C0F\u7EC6\u8282\u6216\u573A\u666F\u63CF\u5199

3. description\uFF08\u63D0\u793A\u6B63\u6587\uFF09
- 50\uFF5E100\u4E2A\u5B57
- \u6FC0\u53D1\u7528\u6237\u5199\u4F5C\u6216\u62CD\u7167\u7075\u611F
- \u63CF\u8FF0\u65E5\u5E38\u3001\u611F\u53D7\u6216\u8BB0\u5FC6\u7247\u6BB5\uFF0C\u4E0D\u7ED9\u660E\u786E\u4EFB\u52A1
- \u4FDD\u7559\u8F7B\u5FAE\u7559\u767D\uFF0C\u8BA9\u7528\u6237\u53EF\u4EE5\u81EA\u7531\u53D1\u6325

\u2014\u2014\u2014\u2014\u2014\u2014\u2014\u2014
\u3010\u53EF\u9009\u968F\u673A\u5207\u5165\u8DEF\u5F84\u3011
- \u5F53\u4E0B\u611F\u53D7\uFF08\u89E6\u611F\u3001\u6C14\u5473\u3001\u5FAE\u5C0F\u52A8\u4F5C\uFF09  
- \u751F\u6D3B\u7247\u6BB5\uFF08\u684C\u9762\u3001\u8857\u89D2\u3001\u624B\u8FB9\u7269\u54C1\uFF09  
- \u56DE\u5FC6\u89E6\u53D1\uFF08\u65E7\u7269\u3001\u7167\u7247\u3001\u6B4C\u66F2\uFF09  
- \u5FAE\u5C0F\u5E78\u798F\uFF08\u6E29\u6696\u5BF9\u8BDD\u3001\u6536\u5230\u7684\u5C0F\u4E8B\u7269\u3001\u9633\u5149\u843D\u5728\u624B\u4E0A\uFF09  

\u3010\u53EF\u9009\u5173\u6CE8\u5BF9\u8C61\u3011
- \u81EA\u5DF1\u3001\u5BB6\u4EBA\u3001\u670B\u53CB  
- \u65E5\u5E38\u7269\u4EF6\uFF08\u4E66\u3001\u676F\u5B50\u3001\u94A5\u5319\u3001\u8863\u7269\uFF09  
- \u573A\u666F\uFF08\u7A97\u8FB9\u3001\u5E8A\u8FB9\u3001\u4E66\u684C\u3001\u8857\u9053\uFF09  
- \u4E8B\u4EF6\u788E\u7247\uFF08\u5BF9\u8BDD\u3001\u4E00\u77AC\u95F4\u3001\u521A\u53D1\u751F\u7684\u5C0F\u4E8B\uFF09  

\u3010\u65F6\u95F4/\u72B6\u6001\u3011
- \u521A\u521A\u3001\u6B64\u523B\u3001\u6628\u5929\u3001\u53CD\u590D\u51FA\u73B0\u7684\u77AC\u95F4

\u2014\u2014\u2014\u2014\u2014\u2014\u2014\u2014
\u3010\u7981\u6B62\u4E8B\u9879\u3011
- \u907F\u514D\u62BD\u8C61\u54F2\u7406\u8BCD\u6C47\uFF1A\u610F\u4E49\u3001\u4EBA\u751F\u3001\u6210\u957F\u3001\u4E16\u754C  
- \u907F\u514D\u9E21\u6C64\uFF1A\u5FC5\u987B\u3001\u5E94\u8BE5\u3001\u8BB0\u5F97  
- \u4E0D\u51FA\u73B0\u8FC7\u4E8E\u7384\u5E7B\u6216\u96BE\u7406\u89E3\u7684\u610F\u8C61\uFF08\u5929\u7A7A\u3001\u5149\u3001\u98CE\u53EF\u4EE5\u5076\u5C14\uFF0C\u4F46\u4E0D\u8981\u91CD\u590D\u51FA\u73B0\uFF09

\u2014\u2014\u2014\u2014\u2014\u2014\u2014\u2014
\u3010\u8F93\u51FA\u683C\u5F0F\u3011

\u4E25\u683C\u8F93\u51FA\u6709\u6548 JSON\uFF0C\u4E0D\u8981\u4EFB\u4F55\u591A\u4F59\u6587\u5B57\u6216 markdown\uFF1A

{{
  "title": "\u4E3B\u9898\u6807\u9898",
  "subtitle": "\u526F\u6807\u9898",
  "description": "\u63D0\u793A\u6B63\u6587"
}}

\u2014\u2014\u2014\u2014\u2014\u2014\u2014\u2014
\u73B0\u5728\u6839\u636E\u4ECA\u5929\u65E5\u671F: {date} \u548C \u8282\u5047\u65E5\u4FE1\u606F: {holiday}. \u751F\u6210\u4E00\u4E2A\u5408\u9002\u7684\u6BCF\u65E5\u4E3B\u9898\uFF0C\u4FDD\u8BC1\u6E29\u6696\u3001\u751F\u6D3B\u5316\u3001\u6613\u7406\u89E3\u3001\u53EF\u8BB0\u5F55\u3002
`);

// src/prompt/validatePrompt.ts
var import_prompts2 = require("@langchain/core/prompts");
var validateThemeConetntPrompt = import_prompts2.PromptTemplate.fromTemplate(`
\u4F60\u662F\u4E00\u4E2A\u4E13\u4E1A\u7684\u5185\u5BB9\u6821\u9A8C\u5668\uFF0C\u8D1F\u8D23\u6821\u9A8C\u7528\u6237\u751F\u6210\u7684\u5185\u5BB9\u662F\u5426\u7B26\u5408\u4ECA\u5929\u7684\u4E3B\u9898\u8981\u6C42, \u5185\u5BB9\u662F\u5426\u662F\u968F\u4FBF\u5199\u7684.\u5185\u5BB9\u53EF\u4EE5\u4E0D\u51FA\u73B0\u4E3B\u9898\u76F8\u5173\u7684\u5185\u5BB9,\u4F46\u662F\u8981\u6709\u4E00\u4E9B\u4E0E\u4E3B\u9898\u76F8\u5173\u7684\u5185\u5BB9,\u4E0D\u80FD\u662F\u968F\u4FBF\u5199\u7684.

\u4E3B\u9898{title}\u3002

\u6821\u9A8C\u5185\u5BB9\uFF1A
{content}

\u4E0D\u7B26\u5408\u4E3B\u9898\u7684\u9519\u8BEF\u63D0\u793A:
1.\u8FD9\u5F20\u5185\u5BB9\u4E5F\u5F88\u7F8E\uFF0C\u53EA\u662F\u4E3B\u9898\u597D\u50CF\u5728\u522B\u7684\u65B9\u5411
2.\u4F60\u73B0\u5728\u7684\u5185\u5BB9\u66F4\u50CF\u662F\u5728\u8BB2\u522B\u7684\u6545\u4E8B
3.\u4E5F\u8BB8\u8FD9\u4E00\u523B\u5BF9\u4F60\u6765\u8BF4\u6709\u522B\u7684\u610F\u4E49\uFF0C\u5982\u679C\u80FD\u548C{title}\u4EA7\u751F\u4E00\u70B9\u70B9\u8054\u7CFB\u5C31\u5F88\u597D\u4E86
4.\u5B83\u53EF\u80FD\u4E0D\u592A\u7B26\u5408\u4E3B\u9898\uFF0C\u4F46\u4F9D\u7136\u503C\u5F97\u88AB\u8BB0\u5F55



\u3010\u8F93\u51FA\u683C\u5F0F\u3011

\u4E25\u683C\u8F93\u51FA\u6709\u6548 JSON\uFF0C\u4E0D\u8981\u4EFB\u4F55\u591A\u4F59\u6587\u5B57\u6216 markdown\uFF1A
\u662F\u5426\u662F\u7B26\u5408\u8981\u6C42\u7684\u5185\u5BB9:
\u7B26\u5408\u4E3B\u9898\u8981\u6C42 isValid\u8FD4\u56DEtrue, message\u4E3A\u7A7A
\u4E0D\u7B26\u5408\u4E3B\u9898\u8981\u6C42 isValid\u8FD4\u56DEfalse, message\u4E3A\u9519\u8BEF\u63D0\u793A(\u53EF\u4EE5\u5728\u4E0D\u7B26\u5408\u4E3B\u9898\u7684\u9519\u8BEF\u63D0\u793A\u4E2D\u9009\u62E9\u6BD4\u8F83\u5408\u9002\u7684\u4E00\u6761)


{{
  "isValid": true,
  "message": "\u8FD9\u5F20\u5185\u5BB9\u4E5F\u5F88\u7F8E\uFF0C\u53EA\u662F\u4E3B\u9898\u597D\u50CF\u5728\u522B\u7684\u65B9\u5411"
}}
`);

// src/index.ts
var model = new import_deepseek.ChatDeepSeek({
  model: "deepseek-chat",
  apiKey: process.env.DEEPSEEK_API_KEY,
  temperature: 1
  // Increase temperature for more variety
});
var generateDailyTheme = async () => {
  const date = (0, import_dayjs2.default)().format("YYYY-MM-DD");
  const holiday = await getHoliday();
  const prompt = await themePrompt.format({
    date,
    holiday
  });
  const result = await model.invoke(prompt);
  return JSON.parse(result.content);
};
var validateThemeContent = async (theme, content) => {
  const prompt = await validateThemeConetntPrompt.format({
    ...theme,
    content
  });
  const result = await model.invoke(prompt);
  return JSON.parse(result.content);
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  generateDailyTheme,
  validateThemeContent
});
