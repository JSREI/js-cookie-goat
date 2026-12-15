// ==UserScript==
// @name         JS Cookie Monitor/Debugger Hook
// @namespace    https://github.com/CC11001100/js-cookie-monitor-debugger-hook
// @version      0.11
// @description  用于监控js对cookie的修改，或者在cookie符合给定条件时进入断点
// @document     https://github.com/CC11001100/js-cookie-monitor-debugger-hook
// @author       CC11001100
// @match        *://*/*
// @run-at       document-start
// @grant        GM_registerMenuCommand
// ==/UserScript==


//    ▗▄▄▄▖▗▖  ▗▖▗▄▄▖ ▗▄▄▄▖ ▗▄▄▖ ▗▄▄▖▗▄▄▖ ▗▄▄▄▖▗▄▄▖▗▄▄▄▖
//      █   ▝▚▞▘ ▐▌ ▐▌▐▌   ▐▌   ▐▌   ▐▌ ▐▌  █  ▐▌ ▐▌ █
//      █    ▐▌  ▐▛▀▘ ▐▛▀▀▘ ▝▀▚▖▐▌   ▐▛▀▚▖  █  ▐▛▀▘  █
//      █    ▐▌  ▐▌   ▐▙▄▄▖▗▄▄▞▘▝▚▄▄▖▐▌ ▐▌▗▄█▄▖▐▌    █
//    
//    
//    
//    ▗▖ ▗▖ ▗▄▄▖▗▄▄▄▖▗▄▄▖  ▗▄▄▖ ▗▄▄▖▗▄▄▖ ▗▄▄▄▖▗▄▄▖▗▄▄▄▖
//    ▐▌ ▐▌▐▌   ▐▌   ▐▌ ▐▌▐▌   ▐▌   ▐▌ ▐▌  █  ▐▌ ▐▌ █
//    ▐▌ ▐▌ ▝▀▚▖▐▛▀▀▘▐▛▀▚▖ ▝▀▚▖▐▌   ▐▛▀▚▖  █  ▐▛▀▘  █
//    ▝▚▄▞▘▗▄▄▞▘▐▙▄▄▖▐▌ ▐▌▗▄▄▞▘▝▚▄▄▖▐▌ ▐▌▗▄█▄▖▐▌    █
//    
//    
//    
//    ▗▄▄▄▖▗▄▄▄▖▗▖  ▗▖▗▄▄▖ ▗▖    ▗▄▖▗▄▄▄▖▗▄▄▄▖
//      █  ▐▌   ▐▛▚▞▜▌▐▌ ▐▌▐▌   ▐▌ ▐▌ █  ▐▌
//      █  ▐▛▀▀▘▐▌  ▐▌▐▛▀▘ ▐▌   ▐▛▀▜▌ █  ▐▛▀▀▘
//      █  ▐▙▄▄▖▐▌  ▐▌▐▌   ▐▙▄▄▖▐▌ ▐▌ █  ▐▙▄▄▖
//    
//    
//    
//    

/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ([
/* 0 */,
/* 1 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   debuggerRules: () => (/* reexport safe */ _config__WEBPACK_IMPORTED_MODULE_0__.debuggerRules),
/* harmony export */   definePropertyIsMe: () => (/* reexport safe */ _config__WEBPACK_IMPORTED_MODULE_0__.definePropertyIsMe),
/* harmony export */   getConsoleLogFontSize: () => (/* reexport safe */ _config__WEBPACK_IMPORTED_MODULE_0__.getConsoleLogFontSize),
/* harmony export */   getEventDebuggerConfig: () => (/* reexport safe */ _config__WEBPACK_IMPORTED_MODULE_0__.getEventDebuggerConfig),
/* harmony export */   getIgnoreUpdateButNotChanged: () => (/* reexport safe */ _config__WEBPACK_IMPORTED_MODULE_0__.getIgnoreUpdateButNotChanged),
/* harmony export */   getRealDocumentCookieProperty: () => (/* reexport safe */ _config__WEBPACK_IMPORTED_MODULE_0__.getRealDocumentCookieProperty),
/* harmony export */   initCookieMonitor: () => (/* reexport safe */ _init__WEBPACK_IMPORTED_MODULE_1__.initCookieMonitor),
/* harmony export */   initLoggerConfig: () => (/* reexport safe */ _config__WEBPACK_IMPORTED_MODULE_0__.initLoggerConfig),
/* harmony export */   setRealDocumentCookieProperty: () => (/* reexport safe */ _config__WEBPACK_IMPORTED_MODULE_0__.setRealDocumentCookieProperty)
/* harmony export */ });
/* harmony import */ var _config__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2);
/* harmony import */ var _init__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(7);




/***/ }),
/* 2 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   debuggerRules: () => (/* binding */ debuggerRules),
/* harmony export */   definePropertyIsMe: () => (/* binding */ definePropertyIsMe),
/* harmony export */   getConsoleLogFontSize: () => (/* binding */ getConsoleLogFontSize),
/* harmony export */   getEventDebuggerConfig: () => (/* binding */ getEventDebuggerConfig),
/* harmony export */   getIgnoreUpdateButNotChanged: () => (/* binding */ getIgnoreUpdateButNotChanged),
/* harmony export */   getRealDocumentCookieProperty: () => (/* binding */ getRealDocumentCookieProperty),
/* harmony export */   initLoggerConfig: () => (/* binding */ initLoggerConfig),
/* harmony export */   setRealDocumentCookieProperty: () => (/* binding */ setRealDocumentCookieProperty)
/* harmony export */ });
/* harmony import */ var _logger_logger__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(3);

// @ts-ignore - 为与原JS版本保持一致，忽略类型检查
const debuggerRules = [];
// example:
// const debuggerRules = ["foo", /foo_\d+/];
// 设置事件断点是否开启，一般保持默认即可
const enableEventDebugger = {
    "add": true, "update": true, "delete": true, "read": true,
};
// 在控制台打印日志时字体大小，根据自己喜好调整
// 众所周知，12px是宇宙通用大小
const consoleLogFontSize = 12;
// 使用document.cookie更新cookie，但是cookie新的值和原来的值一样，此时要不要忽略这个事件
const ignoreUpdateButNotChanged = false;
// 网站的开发者也可能会使用到Object.，这会与工具内置的冲突，使用这个变量持有者目标网站开发者自己设置的
// 然后在执行的时候使其真正的生效，这样不影响原有的逻辑
let realDocumentCookieProperty = null;
// 用于区分是本插件自己调用的definePropertyIsMe还是外部调用的
const definePropertyIsMe = "CC11001100-js-cookie-monitor-debugger-hook";
// 初始化日志配置
function initLoggerConfig() {
    _logger_logger__WEBPACK_IMPORTED_MODULE_0__["default"].setConfig({
        fontSize: consoleLogFontSize,
        prefix: 'JS Cookie Monitor:'
    });
}
// 导出获取配置的函数
function getEventDebuggerConfig() {
    return enableEventDebugger;
}
function getConsoleLogFontSize() {
    return consoleLogFontSize;
}
function getIgnoreUpdateButNotChanged() {
    return ignoreUpdateButNotChanged;
}
function getRealDocumentCookieProperty() {
    return realDocumentCookieProperty;
}
function setRealDocumentCookieProperty(property) {
    realDocumentCookieProperty = property;
}


/***/ }),
/* 3 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   custom: () => (/* binding */ custom),
/* harmony export */   debug: () => (/* binding */ debug),
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__),
/* harmony export */   error: () => (/* binding */ error),
/* harmony export */   getLoggerConfig: () => (/* binding */ getLoggerConfig),
/* harmony export */   info: () => (/* binding */ info),
/* harmony export */   setLoggerConfig: () => (/* binding */ setLoggerConfig),
/* harmony export */   warn: () => (/* binding */ warn)
/* harmony export */ });
/* harmony import */ var _types__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(4);
/* harmony import */ var _utils_debugger__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(5);
/* harmony import */ var _utils_time__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(6);



/**
 * 默认日志配置
 */
const defaultConfig = {
    level: _types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.INFO,
    showTimestamp: true,
    showLogLevel: true,
    showCodeLocation: true,
    prefix: 'JS Cookie Monitor:',
    fontSize: 12
};
/**
 * 当前日志配置
 */
let config = Object.assign({}, defaultConfig);
/**
 * 日志级别对应的样式
 */
const LOG_LEVEL_STYLES = {
    [_types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.DEBUG]: { background: '#E8F5E9', textColor: '#2E7D32' },
    [_types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.INFO]: { background: '#E3F2FD', textColor: '#1565C0' },
    [_types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.WARN]: { background: '#FFF8E1', textColor: '#F57F17' },
    [_types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.ERROR]: { background: '#FFEBEE', textColor: '#C62828' },
    [_types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.NONE]: { background: '#FFFFFF', textColor: '#000000' }
};
/**
 * 获取当前日志配置
 * @returns 当前日志配置
 */
function getLoggerConfig() {
    return Object.assign({}, config);
}
/**
 * 设置日志配置
 * @param newConfig 新的日志配置（部分）
 */
function setLoggerConfig(newConfig) {
    config = Object.assign(Object.assign({}, config), newConfig);
}
/**
 * 生成格式化字符串数组
 * @param partsCount 部分数量
 * @returns 格式化字符串数组拼接后的字符串
 */
function genFormatArray(partsCount) {
    return Array(partsCount).fill('%c%s').join('');
}
/**
 * 构建带样式的消息
 * @param level 日志级别
 * @param message 消息内容 (可以有多个参数)
 * @returns [格式化字符串, ...样式和消息交替排列的数组]
 */
function buildStyledMessage(level, ...messages) {
    const { background, textColor } = LOG_LEVEL_STYLES[level];
    const baseStyle = `color: ${textColor}; background: ${background}; font-size: ${config.fontSize}px;`;
    const boldStyle = `${baseStyle} font-weight: bold;`;
    const parts = [];
    // 添加时间戳
    if (config.showTimestamp) {
        parts.push(baseStyle, (0,_utils_time__WEBPACK_IMPORTED_MODULE_2__.now)());
    }
    // 添加前缀
    parts.push(baseStyle, `${config.prefix} `);
    // 添加日志级别
    if (config.showLogLevel) {
        parts.push(boldStyle, `[${level.toUpperCase()}]`);
        parts.push(baseStyle, ' ');
    }
    // 添加消息
    for (let i = 0; i < messages.length; i++) {
        const message = messages[i];
        // 对象和数组使用JSON格式化
        if (typeof message === 'object' && message !== null) {
            try {
                parts.push(boldStyle, JSON.stringify(message, null, 2));
            }
            catch (e) {
                parts.push(boldStyle, String(message));
            }
        }
        else {
            parts.push(i % 2 === 0 ? baseStyle : boldStyle, String(message));
        }
        if (i < messages.length - 1) {
            parts.push(baseStyle, ' ');
        }
    }
    // 添加代码位置
    if (config.showCodeLocation) {
        parts.push(baseStyle, ` [at ${(0,_utils_debugger__WEBPACK_IMPORTED_MODULE_1__.getCodeLocation)()}]`);
    }
    return [genFormatArray(parts.length / 2), ...parts];
}
/**
 * 检查是否应该打印指定级别的日志
 * @param level 日志级别
 * @returns 是否应该打印
 */
function shouldLog(level) {
    const levels = [
        _types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.DEBUG,
        _types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.INFO,
        _types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.WARN,
        _types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.ERROR
    ];
    // NONE 级别不打印任何日志
    if (config.level === _types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.NONE) {
        return false;
    }
    return levels.indexOf(level) >= levels.indexOf(config.level);
}
/**
 * 打印调试日志
 * @param messages 消息参数 (可以有多个)
 */
function debug(...messages) {
    if (!shouldLog(_types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.DEBUG))
        return;
    const [format, ...args] = buildStyledMessage(_types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.DEBUG, ...messages);
    console.log(format, ...args);
}
/**
 * 打印信息日志
 * @param messages 消息参数 (可以有多个)
 */
function info(...messages) {
    if (!shouldLog(_types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.INFO))
        return;
    const [format, ...args] = buildStyledMessage(_types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.INFO, ...messages);
    console.log(format, ...args);
}
/**
 * 打印警告日志
 * @param messages 消息参数 (可以有多个)
 */
function warn(...messages) {
    if (!shouldLog(_types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.WARN))
        return;
    const [format, ...args] = buildStyledMessage(_types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.WARN, ...messages);
    console.warn(format, ...args);
}
/**
 * 打印错误日志
 * @param messages 消息参数 (可以有多个)
 */
function error(...messages) {
    if (!shouldLog(_types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.ERROR))
        return;
    const [format, ...args] = buildStyledMessage(_types__WEBPACK_IMPORTED_MODULE_0__.LogLevel.ERROR, ...messages);
    console.error(format, ...args);
}
/**
 * 打印自定义背景颜色的日志
 * @param backgroundColor 背景颜色
 * @param textColor 文本颜色
 * @param messages 消息参数 (可以有多个)
 */
function custom(backgroundColor, textColor, ...messages) {
    const baseStyle = `color: ${textColor}; background: ${backgroundColor}; font-size: ${config.fontSize}px;`;
    const boldStyle = `${baseStyle} font-weight: bold;`;
    const parts = [];
    // 添加时间戳
    if (config.showTimestamp) {
        parts.push(baseStyle, (0,_utils_time__WEBPACK_IMPORTED_MODULE_2__.now)());
    }
    // 添加前缀
    parts.push(baseStyle, `${config.prefix} `);
    // 添加消息
    for (let i = 0; i < messages.length; i++) {
        const message = messages[i];
        if (typeof message === 'object' && message !== null) {
            try {
                parts.push(boldStyle, JSON.stringify(message, null, 2));
            }
            catch (e) {
                parts.push(boldStyle, String(message));
            }
        }
        else {
            parts.push(i % 2 === 0 ? baseStyle : boldStyle, String(message));
        }
        if (i < messages.length - 1) {
            parts.push(baseStyle, ' ');
        }
    }
    // 添加代码位置
    if (config.showCodeLocation) {
        parts.push(baseStyle, ` [at ${(0,_utils_debugger__WEBPACK_IMPORTED_MODULE_1__.getCodeLocation)()}]`);
    }
    console.log(genFormatArray(parts.length / 2), ...parts);
}
// 导出默认日志实例
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ({
    debug,
    info,
    warn,
    error,
    custom,
    getConfig: getLoggerConfig,
    setConfig: setLoggerConfig
});


/***/ }),
/* 4 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   LogLevel: () => (/* binding */ LogLevel)
/* harmony export */ });
/**
 * 日志级别枚举
 */
var LogLevel;
(function (LogLevel) {
    LogLevel["DEBUG"] = "debug";
    LogLevel["INFO"] = "info";
    LogLevel["WARN"] = "warn";
    LogLevel["ERROR"] = "error";
    LogLevel["NONE"] = "none";
})(LogLevel || (LogLevel = {}));


/***/ }),
/* 5 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getCodeLocation: () => (/* binding */ getCodeLocation)
/* harmony export */ });
/**
 * 获取代码调用位置
 * @returns 代码位置字符串
 */
function getCodeLocation() {
    var _a, _b, _c;
    try {
        const callstack = ((_a = new Error().stack) === null || _a === void 0 ? void 0 : _a.split("\n")) || [];
        // 尝试查找包含特定标识的行
        const index = callstack.findIndex(line => line && line.indexOf("cc11001100") !== -1);
        if (index !== -1 && index + 2 < callstack.length) {
            // 如果找到标识，返回标识后的第三行
            return ((_b = callstack[index + 2]) === null || _b === void 0 ? void 0 : _b.trim()) || "未知位置";
        }
        // 如果没找到标识或堆栈不足，返回堆栈中有意义的一行
        for (let i = 0; i < callstack.length; i++) {
            const line = callstack[i];
            if (line && !line.includes("getCodeLocation") && !line.includes("Error") && !line.includes("at Object.") && !line.includes("at Module.")) {
                return line.trim();
            }
        }
        // 如果实在找不到合适的行，至少返回堆栈的第一行
        return ((_c = callstack[0]) === null || _c === void 0 ? void 0 : _c.trim()) || "未知位置";
    }
    catch (e) {
        // 出错时返回安全值
        return "位置获取失败";
    }
}


/***/ }),
/* 6 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   formatDate: () => (/* binding */ formatDate),
/* harmony export */   formatDateTime: () => (/* binding */ formatDateTime),
/* harmony export */   formatTime: () => (/* binding */ formatTime),
/* harmony export */   getTimezoneName: () => (/* binding */ getTimezoneName),
/* harmony export */   getTimezoneOffset: () => (/* binding */ getTimezoneOffset),
/* harmony export */   now: () => (/* binding */ now)
/* harmony export */ });
/**
 * 时间工具函数集合
 * 提供了各种时间格式化、解析和操作函数
 */
/**
 * 格式化当前时间为指定格式的字符串
 * @param format 输出格式，可选值：
 *   - 'default': "[YYYY-MM-DD HH:mm:ss.SSS]"
 *   - 'date': "YYYY-MM-DD"
 *   - 'time': "HH:mm:ss"
 *   - 'datetime': "YYYY-MM-DD HH:mm:ss"
 *   - 'iso': ISO 8601格式
 * @returns 格式化后的时间字符串
 */
function now(format = 'default') {
    const date = new Date();
    switch (format) {
        case 'date':
            return formatDate(date);
        case 'time':
            return formatTime(date);
        case 'datetime':
            return formatDateTime(date);
        case 'iso':
            return date.toISOString();
        case 'default':
        default:
            return `[${formatDateTime(date, true)}]`;
    }
}
/**
 * 格式化日期部分 (YYYY-MM-DD)
 * @param date Date对象
 * @returns 格式化后的日期字符串
 */
function formatDate(date) {
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).replace(/\//g, '-');
}
/**
 * 格式化时间部分 (HH:mm:ss)
 * @param date Date对象
 * @param withMilliseconds 是否包含毫秒
 * @returns 格式化后的时间字符串
 */
function formatTime(date, withMilliseconds = false) {
    const time = date.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
    return withMilliseconds
        ? `${time}.${String(date.getMilliseconds()).padStart(3, '0')}`
        : time;
}
/**
 * 格式化日期和时间 (YYYY-MM-DD HH:mm:ss)
 * @param date Date对象
 * @param withMilliseconds 是否包含毫秒
 * @returns 格式化后的日期时间字符串
 */
function formatDateTime(date, withMilliseconds = false) {
    return `${formatDate(date)} ${formatTime(date, withMilliseconds)}`;
}
/**
 * 获取用户浏览器的当前时区偏移（分钟）
 * @returns 时区偏移（分钟）
 */
function getTimezoneOffset() {
    return new Date().getTimezoneOffset();
}
/**
 * 获取用户浏览器的时区名称
 * @returns 时区名称字符串，如 "Asia/Shanghai" 或 "UTC+8"
 */
function getTimezoneName() {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
    }
    catch (e) {
        // 如果Intl API不可用，返回基于偏移量的时区名称
        const offset = -getTimezoneOffset() / 60; // 转换为小时且反转符号
        return `UTC${offset >= 0 ? '+' : ''}${offset}`;
    }
}


/***/ }),
/* 7 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   initCookieMonitor: () => (/* binding */ initCookieMonitor)
/* harmony export */ });
/* harmony import */ var _hooks__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8);
/* harmony import */ var _rules__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(19);
/* harmony import */ var _config__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(2);



/**
 * 初始化Cookie监控器
 * 安装钩子并标准化规则
 */
function initCookieMonitor() {
    // 使用文档： https://github.com/CC11001100/js-cookie-monitor-debugger-hook
    // 初始化日志配置
    (0,_config__WEBPACK_IMPORTED_MODULE_2__.initLoggerConfig)();
    // 安装属性钩子
    (0,_hooks__WEBPACK_IMPORTED_MODULE_0__.installPropertyHooks)();
    // 安装Cookie钩子
    (0,_hooks__WEBPACK_IMPORTED_MODULE_0__.installCookieHooks)();
    // 标准化规则配置
    (0,_rules__WEBPACK_IMPORTED_MODULE_1__.standardizingRules)();
}


/***/ }),
/* 8 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   installCookieHooks: () => (/* reexport safe */ _cookie_hooks__WEBPACK_IMPORTED_MODULE_1__.installCookieHooks),
/* harmony export */   installPropertyHooks: () => (/* reexport safe */ _property_hooks__WEBPACK_IMPORTED_MODULE_0__.installPropertyHooks)
/* harmony export */ });
/* harmony import */ var _property_hooks__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(9);
/* harmony import */ var _cookie_hooks__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(10);




/***/ }),
/* 9 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   installPropertyHooks: () => (/* binding */ installPropertyHooks)
/* harmony export */ });
/* harmony import */ var _cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2);

/**
 * 安装属性钩子
 * 拦截 Object.defineProperty 和 Object.defineProperties 的调用
 */
function installPropertyHooks() {
    // 页面内部的Object.defineProperty需要能够劫持一下
    (function () {
        // 把Object.defineProperty给拦截了
        Object.defineProperty = new Proxy(Object.defineProperty, {
            apply: function (target, thisArg, argArray) {
                // 检查是否是自己调用的
                const isMe = argArray && argArray.length >= 3 && argArray[2] && _cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__.definePropertyIsMe in argArray[2];
                // 检查是否是定义的document.cookie
                const isDocumentCookie = argArray && argArray.length >= 2 && argArray[0] === document && "cookie" === argArray[1];
                if (!isMe && isDocumentCookie) {
                    // 检查要定义访问符的是否是document.cookie这个方法的话就包装一下，保证同时多个都能被调用到
                    if (argArray && argArray.length >= 3) {
                        // 更新一下real property就不管了，
                        (0,_cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__.setRealDocumentCookieProperty)(argArray[2]);
                        return;
                    }
                }
                // @ts-ignore - 允许动态参数
                return target.apply(thisArg, argArray);
            }
        });
        Object.defineProperty.toString = function () {
            return "function defineProperty() { [native code] }";
        };
        // 把Object.defineProperties也给拦截了
        Object.defineProperties = new Proxy(Object.defineProperties, {
            apply: function (target, thisArg, argArray) {
                // 可能会通过如下代码来调用：
                // Object.defineProperties(document, {"cookie": {...})
                const isDocumentCookie = argArray && argArray.length >= 2 && document === argArray[0] && "cookie" in argArray[1];
                if (isDocumentCookie) {
                    // 把要设置的property描述符持有者
                    (0,_cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__.setRealDocumentCookieProperty)(argArray[1]["cookie"]);
                    // 任务这个cookie的define已经执行完了，将其删除掉
                    delete argArray[1]["cookie"];
                    // 如果只有一个cookie的话，删除完没有其它的属性了，则没必要继续往下了
                    // 如果有剩余的属性的话，则需要原样继续执行
                    if (!Object.keys(argArray[1]).length) {
                        return;
                    }
                }
                // @ts-ignore - 允许动态参数
                return target.apply(thisArg, argArray);
            }
        });
        Object.defineProperties.toString = function () {
            return "function defineProperties() { [native code] }";
        };
    })();
}


/***/ }),
/* 10 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   installCookieHooks: () => (/* binding */ installCookieHooks)
/* harmony export */ });
/* harmony import */ var _cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2);
/* harmony import */ var _events_handlers__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(11);


/**
 * 安装Cookie钩子
 * 拦截document.cookie属性的访问和设置
 */
function installCookieHooks() {
    // 此处实现的反复hook，保证页面流程能够继续往下走下去
    (function addCookieHook() {
        const handler = {
            get: () => {
                // 先恢复原状
                // @ts-ignore - 允许delete操作
                delete document.cookie;
                try {
                    // 如果网站开发者有设置自己的属性访问符的话，则以他设置的为准，把它的返回值作为此函数最终的返回值，保持其原有逻辑
                    const realProperty = (0,_cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__.getRealDocumentCookieProperty)();
                    if (realProperty && "get" in realProperty && realProperty["get"]) {
                        // 在网站执行者自己定义的cookie的property执行期间，我们的工具添加的hook是被下掉的，所以是没有影响的
                        // fix #13 此处的this需要绑定为document
                        // @ts-ignore - 允许将IArguments传递给apply方法
                        return realProperty["get"].apply(document, arguments);
                    }
                    else {
                        // 如果网站开发者没有设置自己的property的话，则获取到真正的cookie值返回
                        return document.cookie;
                    }
                }
                finally {
                    // 然后这么获取完之后，还是要把hook加上
                    addCookieHook();
                }
            }, set: (newValue) => {
                // 先触发相关的事件
                (0,_events_handlers__WEBPACK_IMPORTED_MODULE_1__.cc11001100_onSetCookie)(newValue);
                // 然后恢复原状，把我们设置的hook啥的下掉
                // @ts-ignore - 允许delete操作
                delete document.cookie;
                try {
                    // 如果网站开发者有设置自己的属性访问符的话，则以他设置的为准
                    const realProperty = (0,_cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__.getRealDocumentCookieProperty)();
                    if (realProperty && "set" in realProperty && realProperty["set"]) {
                        // 在网站执行者自己定义的cookie的property执行期间，我们的工具添加的hook是被下掉的，所以是没有影响的
                        // 不过这同时带来一个新的问题，就是如果它在这个property中进行cookie的操作我们无法感知到，那能怎么办呢？有得必有失
                        // TODO 2023-7-26 22:02:11 那，有没有比较简单的"我全都要"的方案呢？
                        // fix #13 此处的this需要绑定为document
                        realProperty["set"].apply(document, [newValue]);
                    }
                    else {
                        // 如果网站开发者没有设置property或者没有设置set的话，则还是走默认的赋值逻辑
                        document.cookie = newValue;
                    }
                }
                finally {
                    // 然后再把hook设置上，加在finally里保证就算出错了也能恢复hook
                    addCookieHook();
                }
            }, configurable: true, enumerable: false,
        };
        handler[_cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__.definePropertyIsMe] = true;
        Object.defineProperty(document, "cookie", handler);
    })();
}


/***/ }),
/* 11 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   cc11001100_onSetCookie: () => (/* binding */ cc11001100_onSetCookie),
/* harmony export */   onAddCookie: () => (/* binding */ onAddCookie),
/* harmony export */   onDeleteCookie: () => (/* binding */ onDeleteCookie),
/* harmony export */   onReadCookie: () => (/* binding */ onReadCookie),
/* harmony export */   onUpdateCookie: () => (/* binding */ onUpdateCookie)
/* harmony export */ });
/* harmony import */ var _cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2);
/* harmony import */ var _rules_tester__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(12);
/* harmony import */ var _parser__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(13);
/* harmony import */ var _logger_logger__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(3);




/**
 * 这个方法的前缀起到命名空间的作用，等下调用栈追溯赋值cookie的代码时需要用这个名字作为终结标志
 *
 * @param newValue Cookie新值
 */
function cc11001100_onSetCookie(newValue) {
    var _a;
    const cookiePair = (0,_parser__WEBPACK_IMPORTED_MODULE_2__.parseSetCookie)(newValue);
    const currentCookieMap = (0,_parser__WEBPACK_IMPORTED_MODULE_2__.getCurrentCookieMap)();
    // 如果过期时间为当前时间之前，则为删除，有可能没设置？虽然目前为止没碰到这样的...
    if (cookiePair.expires !== null && new Date().getTime() >= cookiePair.expires) {
        onDeleteCookie(newValue, cookiePair.name, cookiePair.value || (((_a = currentCookieMap.get(cookiePair.name)) === null || _a === void 0 ? void 0 : _a.value) || null));
        return;
    }
    // 如果之前已经存在，则是修改
    if (currentCookieMap.has(cookiePair.name)) {
        onUpdateCookie(newValue, cookiePair.name, currentCookieMap.get(cookiePair.name).value || "", cookiePair.value);
        return;
    }
    // 否则则为添加
    onAddCookie(newValue, cookiePair.name, cookiePair.value);
}
/**
 * 处理读取Cookie事件
 * @param cookieOriginalValue 原始Cookie字符串
 * @param cookieName Cookie名称
 * @param cookieValue Cookie值
 */
function onReadCookie(cookieOriginalValue, cookieName, cookieValue) {
    // 虽然原JS版本中这个函数是空的，但为了完整性添加实现
    // 需要触发读取Cookie功能时，取消以下代码的注释
    /*
    logger.custom('#4169E1', 'black',
        "read cookie, cookieName = ", cookieName,
        ", value = ", cookieValue
    );

    testDebuggerRules(cookieOriginalValue, "read", cookieName, cookieValue, null);
    */
}
/**
 * 处理删除Cookie事件
 * @param cookieOriginalValue 原始Cookie字符串
 * @param cookieName Cookie名称
 * @param cookieValue Cookie值
 */
function onDeleteCookie(cookieOriginalValue, cookieName, cookieValue) {
    _logger_logger__WEBPACK_IMPORTED_MODULE_3__["default"].custom('#E50000', 'black', "delete cookie, cookieName = ", cookieName, ...(cookieValue ? [", value = ", cookieValue] : []));
    // @ts-ignore - 保持与原JS版本一致的调用方式
    (0,_rules_tester__WEBPACK_IMPORTED_MODULE_1__.testDebuggerRules)(cookieOriginalValue, "delete", cookieName, cookieValue);
}
/**
 * 处理更新Cookie事件
 * @param cookieOriginalValue 原始Cookie字符串
 * @param cookieName Cookie名称
 * @param oldCookieValue 旧Cookie值
 * @param newCookieValue 新Cookie值
 */
function onUpdateCookie(cookieOriginalValue, cookieName, oldCookieValue, newCookieValue) {
    const cookieValueChanged = oldCookieValue !== newCookieValue;
    // 忽略cookie更新但值没变的情况
    if ((0,_cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__.getIgnoreUpdateButNotChanged)() && !cookieValueChanged) {
        return;
    }
    _logger_logger__WEBPACK_IMPORTED_MODULE_3__["default"].custom('#FE9900', 'black', "update cookie, cookieName = ", cookieName, ...(cookieValueChanged
        ? [", oldValue = ", oldCookieValue, ", newValue = ", newCookieValue]
        : [", value = ", newCookieValue]), ", valueChanged = ", String(cookieValueChanged));
    (0,_rules_tester__WEBPACK_IMPORTED_MODULE_1__.testDebuggerRules)(cookieOriginalValue, "update", cookieName, newCookieValue, cookieValueChanged);
}
/**
 * 处理添加Cookie事件
 * @param cookieOriginalValue 原始Cookie字符串
 * @param cookieName Cookie名称
 * @param cookieValue Cookie值
 */
function onAddCookie(cookieOriginalValue, cookieName, cookieValue) {
    _logger_logger__WEBPACK_IMPORTED_MODULE_3__["default"].custom('#669934', 'black', "add cookie, cookieName = ", cookieName, ", cookieValue = ", cookieValue);
    // @ts-ignore - 保持与原JS版本一致的调用方式
    (0,_rules_tester__WEBPACK_IMPORTED_MODULE_1__.testDebuggerRules)(cookieOriginalValue, "add", cookieName, cookieValue);
}


/***/ }),
/* 12 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   testDebuggerRules: () => (/* binding */ testDebuggerRules)
/* harmony export */ });
/* harmony import */ var _cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2);

/**
 * 当断点停在这里时查看这个方法各个参数的值能够大致了解断点情况
 *
 *   鼠标移动到变量上查看变量的值
 *
 * @param setCookieOriginalValue 目标网站使用document.cookie时赋值的原始值是什么，这个值没有 URL decode，
 *                                  如果要分析它请拷贝其值到外面分析，这里只是提供一种可能性
 * @param eventName 本次是发生了什么事件，add增加新cookie、update更新cookie的值、delete表示cookie被删除
 * @param cookieName 本脚本对setCookieOriginalValue解析出的cookie名字，会被URL decode
 * @param cookieValue 本脚本对setCookieOriginalValue解析出的cookie值，会被URL decode
 * @param cookieValueChanged 只在update事件时有值，用于帮助快速确定本次update有没有修改cookie的值
 */
function testDebuggerRules(setCookieOriginalValue, eventName, cookieName, cookieValue, cookieValueChanged) {
    for (let rule of _cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__.debuggerRules) {
        // rule当前的值表示被什么断点规则匹配到了，可以把鼠标移动到rule变量上查看
        if (rule.test(eventName, cookieName, cookieValue)) {
            // 如果规则匹配的话则进入断点
            debugger;
        }
    }
}


/***/ }),
/* 13 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getCurrentCookieMap: () => (/* binding */ getCurrentCookieMap),
/* harmony export */   parseSetCookie: () => (/* binding */ parseSetCookie)
/* harmony export */ });
/* harmony import */ var _models__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(14);
/* harmony import */ var _utils__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(17);


/**
 * 将本次设置cookie的字符串解析为容易处理的形式
 *
 * @param cookieString 原始Cookie字符串
 * @returns 解析后的Cookie对象
 */
function parseSetCookie(cookieString) {
    // uuid_tt_dd=10_37476713480-1609821005397-659114; Expires=Thu, 01 Jan 1025 00:00:00 GMT; Path=/; Domain=.csdn.net;
    const cookieStringSplit = cookieString.split(";");
    // @ts-ignore - 与原JS版本保持一致的短路操作
    const { key, value } = (0,_utils__WEBPACK_IMPORTED_MODULE_1__.splitKeyValue)(cookieStringSplit.length && cookieStringSplit[0]);
    const map = new Map();
    for (let i = 1; i < cookieStringSplit.length; i++) {
        const { key, value } = (0,_utils__WEBPACK_IMPORTED_MODULE_1__.splitKeyValue)(cookieStringSplit[i]);
        map.set(key.toLowerCase(), value);
    }
    // 当不设置expires的时候关闭浏览器就过期
    const expires = map.get("expires");
    return new _models__WEBPACK_IMPORTED_MODULE_0__.CookiePair(key, value, expires ? new Date(expires).getTime() : null);
}
/**
 * 获取当前所有已经设置的cookie
 *
 * @returns Cookie映射表
 */
function getCurrentCookieMap() {
    const cookieMap = new Map();
    if (!document.cookie) {
        return cookieMap;
    }
    document.cookie.split(";").forEach(x => {
        const { key, value } = (0,_utils__WEBPACK_IMPORTED_MODULE_1__.splitKeyValue)(x);
        // @ts-ignore - 保持与原JS版本一致，不传第三个参数
        cookieMap.set(key, new _models__WEBPACK_IMPORTED_MODULE_0__.CookiePair(key, value));
    });
    return cookieMap;
}


/***/ }),
/* 14 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   CookiePair: () => (/* reexport safe */ _cookie_pair__WEBPACK_IMPORTED_MODULE_0__.CookiePair),
/* harmony export */   DebuggerRule: () => (/* reexport safe */ _debugger_rule__WEBPACK_IMPORTED_MODULE_1__.DebuggerRule)
/* harmony export */ });
/* harmony import */ var _cookie_pair__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(15);
/* harmony import */ var _debugger_rule__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(16);




/***/ }),
/* 15 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   CookiePair: () => (/* binding */ CookiePair)
/* harmony export */ });
/**
 * 用于在本脚本内部表示一条cookie以方便程序处理
 * 这里只取了有用的信息，忽略了域名及路径，也许需要加上这两个限制？但现在这个脚本已经够臃肿了...
 */
class CookiePair {
    /**
     *
     * @param name Cookie的名字
     * @param value Cookie的值
     * @param expires Cookie的过期时间
     */
    constructor(name, value, expires = null) {
        this.name = name;
        this.value = value;
        this.expires = expires;
    }
}


/***/ }),
/* 16 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   DebuggerRule: () => (/* binding */ DebuggerRule)
/* harmony export */ });
/* harmony import */ var _cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2);

class DebuggerRule {
    constructor(eventName, cookieNameFilter, cookieValueFilter) {
        this.eventName = eventName;
        this.cookieNameFilter = cookieNameFilter;
        this.cookieValueFilter = cookieValueFilter;
    }
    test(eventName, cookieName, cookieValue) {
        return this.testByEventName(eventName) &&
            (this.testByCookieNameFilter(cookieName) || this.testByCookieValueFilter(cookieValue));
    }
    testByEventName(eventName) {
        // 如果此类型的事件断点没有开启，则直接返回
        const enableEventDebugger = (0,_cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__.getEventDebuggerConfig)();
        if (!enableEventDebugger[eventName]) {
            return false;
        }
        // 事件不设置则匹配任何事件
        if (!this.eventName) {
            return true;
        }
        return this.eventName === eventName;
    }
    testByCookieNameFilter(cookieName) {
        if (!cookieName || !this.cookieNameFilter) {
            return false;
        }
        if (typeof this.cookieNameFilter === "string") {
            return this.cookieNameFilter === cookieName;
        }
        if (this.cookieNameFilter instanceof RegExp) {
            return this.cookieNameFilter.test(cookieName);
        }
        return false;
    }
    testByCookieValueFilter(cookieValue) {
        if (!cookieValue || !this.cookieValueFilter) {
            return false;
        }
        if (typeof this.cookieValueFilter === "string") {
            return this.cookieValueFilter === cookieValue;
        }
        if (this.cookieValueFilter instanceof RegExp) {
            return this.cookieValueFilter.test(cookieValue);
        }
        return false;
    }
}


/***/ }),
/* 17 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   formatDate: () => (/* reexport safe */ _time__WEBPACK_IMPORTED_MODULE_2__.formatDate),
/* harmony export */   formatDateTime: () => (/* reexport safe */ _time__WEBPACK_IMPORTED_MODULE_2__.formatDateTime),
/* harmony export */   formatTime: () => (/* reexport safe */ _time__WEBPACK_IMPORTED_MODULE_2__.formatTime),
/* harmony export */   genFormatArray: () => (/* reexport safe */ _format__WEBPACK_IMPORTED_MODULE_1__.genFormatArray),
/* harmony export */   getCodeLocation: () => (/* reexport safe */ _debugger__WEBPACK_IMPORTED_MODULE_0__.getCodeLocation),
/* harmony export */   getTimezoneName: () => (/* reexport safe */ _time__WEBPACK_IMPORTED_MODULE_2__.getTimezoneName),
/* harmony export */   getTimezoneOffset: () => (/* reexport safe */ _time__WEBPACK_IMPORTED_MODULE_2__.getTimezoneOffset),
/* harmony export */   now: () => (/* reexport safe */ _time__WEBPACK_IMPORTED_MODULE_2__.now),
/* harmony export */   splitKeyValue: () => (/* reexport safe */ _format__WEBPACK_IMPORTED_MODULE_1__.splitKeyValue)
/* harmony export */ });
/* harmony import */ var _debugger__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(5);
/* harmony import */ var _format__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(18);
/* harmony import */ var _time__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(6);





/***/ }),
/* 18 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   genFormatArray: () => (/* binding */ genFormatArray),
/* harmony export */   splitKeyValue: () => (/* binding */ splitKeyValue)
/* harmony export */ });
/**
 * 生成日志输出的格式化数组
 * @param messageAndStyleArray 消息和样式数组
 * @returns 格式化数组
 */
function genFormatArray(messageAndStyleArray) {
    const formatArray = [];
    for (let i = 0, end = messageAndStyleArray.length / 2; i < end; i++) {
        formatArray.push("%c%s");
    }
    return formatArray.join("");
}
/**
 * 把按照等号=拼接的key、value字符串切分开
 * @param s 包含键值对的字符串
 * @returns 切分后的键值对对象
 */
function splitKeyValue(s) {
    let key = "", value = "";
    const keyValueArray = (s || "").split("=");
    if (keyValueArray.length) {
        key = decodeURIComponent(keyValueArray[0].trim());
    }
    if (keyValueArray.length > 1) {
        value = decodeURIComponent(keyValueArray.slice(1).join("=").trim());
    }
    return {
        key, value
    };
}


/***/ }),
/* 19 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   standardizingRules: () => (/* reexport safe */ _standardize__WEBPACK_IMPORTED_MODULE_1__.standardizingRules),
/* harmony export */   testDebuggerRules: () => (/* reexport safe */ _tester__WEBPACK_IMPORTED_MODULE_0__.testDebuggerRules)
/* harmony export */ });
/* harmony import */ var _tester__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(12);
/* harmony import */ var _standardize__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(20);




/***/ }),
/* 20 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   standardizingRules: () => (/* binding */ standardizingRules)
/* harmony export */ });
/* harmony import */ var _models__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(14);
/* harmony import */ var _cookie_monitor_config__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2);
/* harmony import */ var _logger_logger__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(3);



/**
 * 将规则整理为标准规则
 */
function standardizingRules() {
    // 用于收集规则配置错误
    const ruleConfigErrorMessage = [];
    const newRules = [];
    while (_cookie_monitor_config__WEBPACK_IMPORTED_MODULE_1__.debuggerRules.length) {
        const rule = _cookie_monitor_config__WEBPACK_IMPORTED_MODULE_1__.debuggerRules.pop();
        // 字符串或正则处理
        if (typeof rule === "string" || rule instanceof RegExp) {
            newRules.push(new _models__WEBPACK_IMPORTED_MODULE_0__.DebuggerRule(null, rule, null));
            continue;
        }
        // 对象处理
        if (typeof rule === "object") {
            for (let key in rule) {
                let events = null;
                let cookieNameFilter = null;
                let cookieValueFilter = null;
                if (key === "events") {
                    events = rule["events"] || "add | delete | update";
                    cookieNameFilter = rule["name"];
                    cookieValueFilter = rule["value"];
                }
                else if (key !== "name" && key !== "value") {
                    events = key;
                    cookieNameFilter = rule[key];
                    cookieValueFilter = rule["value"];
                }
                else {
                    continue;
                }
                // 名字必须配置
                if (!cookieNameFilter) {
                    ruleConfigErrorMessage.push(`必须为此条规则 ${JSON.stringify(rule)} 配置一个Cookie Name匹配条件`);
                    continue;
                }
                if (events) {
                    events.split("|").forEach((eventName) => {
                        eventName = eventName.trim();
                        if (eventName !== "add" && eventName !== "delete" && eventName !== "update") {
                            ruleConfigErrorMessage.push(`此条规则 ${JSON.stringify(rule)} 的Cookie事件名字配置错误，必须为 add、delete、update 三种之一或者|分隔的组合，您配置的是 ${eventName}，仅忽略此无效事件`);
                            return;
                        }
                        newRules.push(new _models__WEBPACK_IMPORTED_MODULE_0__.DebuggerRule(eventName, cookieNameFilter, cookieValueFilter));
                    });
                }
            }
        }
    }
    // 处理错误
    if (ruleConfigErrorMessage.length) {
        let errorMessage = "以下Cookie断点规则配置错误，已忽略： \n ";
        for (let i = 0; i < ruleConfigErrorMessage.length; i++) {
            errorMessage += `${i + 1}. ${ruleConfigErrorMessage[i]}\n`;
        }
        _logger_logger__WEBPACK_IMPORTED_MODULE_2__["default"].error(errorMessage);
    }
    // 将新规则添加到规则列表
    for (let rule of newRules) {
        _cookie_monitor_config__WEBPACK_IMPORTED_MODULE_1__.debuggerRules.push(rule);
    }
}


/***/ }),
/* 21 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   hideModal: () => (/* reexport safe */ _modal__WEBPACK_IMPORTED_MODULE_1__.hideModal),
/* harmony export */   initUI: () => (/* binding */ initUI),
/* harmony export */   registerMenu: () => (/* reexport safe */ _menu__WEBPACK_IMPORTED_MODULE_0__.registerMenu),
/* harmony export */   showModal: () => (/* reexport safe */ _modal__WEBPACK_IMPORTED_MODULE_1__.showModal)
/* harmony export */ });
/* harmony import */ var _menu__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(22);
/* harmony import */ var _modal__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(24);

/**
 * 初始化UI界面
 * 注册油猴菜单并准备UI组件
 */
function initUI() {
    // 注册油猴菜单
    (0,_menu__WEBPACK_IMPORTED_MODULE_0__.registerMenu)();
    // 注入全局样式
    injectGlobalStyles();
    // 加载Font Awesome
    loadFontAwesome();
}
/**
 * 加载Font Awesome
 */
function loadFontAwesome() {
    if (!document.querySelector('#font-awesome-css')) {
        const link = document.createElement('link');
        link.id = 'font-awesome-css';
        link.rel = 'stylesheet';
        link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css';
        document.head.appendChild(link);
    }
}
/**
 * 注入全局样式
 */
function injectGlobalStyles() {
    const style = document.createElement('style');
    style.textContent = `
        /* 重置样式 */
        .jscookie-ui * {
            box-sizing: border-box;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
        }

        /* 全局动画 */
        @keyframes jscookie-fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }

        @keyframes jscookie-slideInUp {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        @keyframes jscookie-slideInDown {
            from {
                opacity: 0;
                transform: translateY(-20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        @keyframes jscookie-scaleIn {
            from {
                opacity: 0;
                transform: scale(0.9);
            }
            to {
                opacity: 1;
                transform: scale(1);
            }
        }

        @keyframes jscookie-pulse {
            0%, 100% {
                transform: scale(1);
                opacity: 1;
            }
            50% {
                transform: scale(1.05);
                opacity: 0.8;
            }
        }

        /* 平滑滚动 */
        .jscookie-ui {
            scroll-behavior: smooth;
        }

        /* 通用过渡效果 */
        .jscookie-ui button,
        .jscookie-ui input,
        .jscookie-ui select {
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* 焦点样式 */
        .jscookie-ui *:focus {
            outline: none;
        }

        .jscookie-ui button:focus-visible,
        .jscookie-ui input:focus-visible,
        .jscookie-ui select:focus-visible {
            box-shadow: 0 0 0 3px rgba(79, 125, 255, 0.2);
        }
    `;
    document.head.appendChild(style);
}
// 导出所有UI组件




/***/ }),
/* 22 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   registerMenu: () => (/* reexport safe */ _register__WEBPACK_IMPORTED_MODULE_0__.registerMenu)
/* harmony export */ });
/* harmony import */ var _register__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(23);



/***/ }),
/* 23 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   registerMenu: () => (/* binding */ registerMenu)
/* harmony export */ });
/* harmony import */ var _modal__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _logger_logger__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(3);


/**
 * 注册油猴菜单
 */
function registerMenu() {
    try {
        if (typeof GM_registerMenuCommand !== 'undefined') {
            // 注册主菜单项 - 打开配置面板
            GM_registerMenuCommand('打开配置面板', () => {
                (0,_modal__WEBPACK_IMPORTED_MODULE_0__.showModal)();
            });
            // 注册调试菜单项
            GM_registerMenuCommand('开启/关闭调试日志', toggleDebugMode);
            _logger_logger__WEBPACK_IMPORTED_MODULE_1__["default"].info('油猴菜单注册成功');
        }
        else {
            _logger_logger__WEBPACK_IMPORTED_MODULE_1__["default"].warn('当前环境不支持GM_registerMenuCommand，无法注册油猴菜单');
            // 备用方案：添加键盘快捷键唤起界面
            addKeyboardShortcut();
        }
    }
    catch (error) {
        _logger_logger__WEBPACK_IMPORTED_MODULE_1__["default"].error('注册油猴菜单失败', error);
    }
}
/**
 * 切换调试模式
 */
function toggleDebugMode() {
    // 实现调试模式切换逻辑
    const isDebugEnabled = localStorage.getItem('jscookie-debug-mode') === 'true';
    localStorage.setItem('jscookie-debug-mode', (!isDebugEnabled).toString());
    _logger_logger__WEBPACK_IMPORTED_MODULE_1__["default"].info(`调试模式已${!isDebugEnabled ? '开启' : '关闭'}`);
}
/**
 * 添加键盘快捷键
 * 在不支持GM_registerMenuCommand的环境下使用
 */
function addKeyboardShortcut() {
    document.addEventListener('keydown', (event) => {
        // Ctrl/Cmd + Shift + J 打开配置面板
        if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'j') {
            (0,_modal__WEBPACK_IMPORTED_MODULE_0__.showModal)();
            event.preventDefault();
        }
    });
    _logger_logger__WEBPACK_IMPORTED_MODULE_1__["default"].info('已添加键盘快捷键: Ctrl/Cmd + Shift + J 打开配置面板');
}


/***/ }),
/* 24 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   hideModal: () => (/* reexport safe */ _modal__WEBPACK_IMPORTED_MODULE_0__.hideModal),
/* harmony export */   showModal: () => (/* reexport safe */ _modal__WEBPACK_IMPORTED_MODULE_0__.showModal)
/* harmony export */ });
/* harmony import */ var _modal__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(25);



/***/ }),
/* 25 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   hideModal: () => (/* binding */ hideModal),
/* harmony export */   isModalVisible: () => (/* binding */ isModalVisible),
/* harmony export */   showModal: () => (/* binding */ showModal)
/* harmony export */ });
/* harmony import */ var _modal_css__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(26);
/* harmony import */ var _modal_html__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(27);
/* harmony import */ var _tabs__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(28);
/* harmony import */ var _tabs_tabs_css__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(30);
/* harmony import */ var _views_breakpoints__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(32);
/* harmony import */ var _views_settings__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(34);
/* harmony import */ var _views_about__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(36);
/* harmony import */ var _views_breakpoints_breakpoints_css__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(38);
/* harmony import */ var _views_settings_settings_css__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(39);
/* harmony import */ var _views_about_about_css__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(40);
/* harmony import */ var _logger_logger__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(3);











// 保存模态框实例
let modalInstance = null;
/**
 * 注入模态框样式
 */
function injectStyles() {
    // 注入模态框基础样式
    if (!document.querySelector('#jscookie-modal-styles')) {
        const style = document.createElement('style');
        style.id = 'jscookie-modal-styles';
        style.textContent = _modal_css__WEBPACK_IMPORTED_MODULE_0__.modalStyles;
        document.head.appendChild(style);
    }
    // 注入断点列表样式
    if (!document.querySelector('#jscookie-breakpoints-styles')) {
        const breakpointsStyle = document.createElement('style');
        breakpointsStyle.id = 'jscookie-breakpoints-styles';
        breakpointsStyle.textContent = _views_breakpoints_breakpoints_css__WEBPACK_IMPORTED_MODULE_7__.breakpointsStyles;
        document.head.appendChild(breakpointsStyle);
    }
    // 注入设置视图样式
    if (!document.querySelector('#jscookie-settings-styles')) {
        const settingsStyle = document.createElement('style');
        settingsStyle.id = 'jscookie-settings-styles';
        settingsStyle.textContent = _views_settings_settings_css__WEBPACK_IMPORTED_MODULE_8__.settingsStyles;
        document.head.appendChild(settingsStyle);
    }
    // 注入关于页面样式
    if (!document.querySelector('#jscookie-about-styles')) {
        const aboutStyle = document.createElement('style');
        aboutStyle.id = 'jscookie-about-styles';
        aboutStyle.textContent = _views_about_about_css__WEBPACK_IMPORTED_MODULE_9__.aboutStyles;
        document.head.appendChild(aboutStyle);
    }
    // 注入标签页样式
    if (!document.querySelector('#jscookie-tabs-styles')) {
        const tabsStyle = document.createElement('style');
        tabsStyle.id = 'jscookie-tabs-styles';
        tabsStyle.textContent = _tabs_tabs_css__WEBPACK_IMPORTED_MODULE_3__.tabsStyles;
        document.head.appendChild(tabsStyle);
    }
}
/**
 * 创建模态框内容
 * @returns 模态框内容HTML
 */
function createModalContent() {
    // 创建各个标签页的内容
    const breakpointsContent = (0,_views_breakpoints__WEBPACK_IMPORTED_MODULE_4__.createBreakpointsView)();
    const settingsContent = (0,_views_settings__WEBPACK_IMPORTED_MODULE_5__.createSettingsView)();
    const aboutContent = (0,_views_about__WEBPACK_IMPORTED_MODULE_6__.createAboutView)();
    // 使用标签页组件创建内容
    const container = document.createElement('div');
    const tabs = new _tabs__WEBPACK_IMPORTED_MODULE_2__.Tabs(container, [
        { id: 'jscookie-tab-breakpoints', title: '<i class="fas fa-bug"></i> 断点列表', content: breakpointsContent, active: true },
        { id: 'jscookie-tab-settings', title: '<i class="fas fa-cog"></i> 全局设置', content: settingsContent },
        { id: 'jscookie-tab-about', title: '<i class="fas fa-info-circle"></i> 关于', content: aboutContent }
    ]);
    // 获取生成的HTML
    return container.innerHTML || '';
}
/**
 * 绑定模态框事件
 * @param modal 模态框元素
 */
function bindModalEvents(modal) {
    // 关闭按钮
    const closeBtn = modal.querySelector('.jscookie-modal-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', hideModal);
    }
    // 取消按钮
    const cancelBtn = modal.querySelector('.jscookie-cancel-btn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', hideModal);
    }
    // 保存按钮
    const saveBtn = modal.querySelector('.jscookie-save-btn');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveSettings);
    }
    // 点击遮罩关闭
    modal.addEventListener('click', (event) => {
        if (event.target === modal) {
            hideModal();
        }
    });
    // ESC按键关闭
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && isModalVisible()) {
            hideModal();
        }
    });
    // 绑定断点相关事件
    bindBreakpointEvents(modal);
}
/**
 * 绑定断点相关事件
 * @param modal 模态框元素
 */
function bindBreakpointEvents(modal) {
    // 添加新规则按钮
    const addBtn = modal.querySelector('.jscookie-add-breakpoint-btn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            showAddRuleForm();
        });
    }
    // 编辑规则按钮
    const editBtns = modal.querySelectorAll('.jscookie-edit-rule-btn');
    editBtns.forEach(btn => {
        btn.addEventListener('click', (event) => {
            const target = event.target;
            const index = target.getAttribute('data-index');
            if (index !== null) {
                editRule(parseInt(index));
            }
        });
    });
    // 删除规则按钮
    const deleteBtns = modal.querySelectorAll('.jscookie-delete-rule-btn');
    deleteBtns.forEach(btn => {
        btn.addEventListener('click', (event) => {
            const target = event.target;
            const index = target.getAttribute('data-index');
            if (index !== null) {
                deleteRule(parseInt(index));
            }
        });
    });
}
/**
 * 保存配置
 */
function saveSettings() {
    try {
        // 遍历表单并收集数据
        const form = document.querySelector('.jscookie-settings-form');
        if (form) {
            // 收集表单数据的逻辑...
            _logger_logger__WEBPACK_IMPORTED_MODULE_10__["default"].info('设置已保存');
            hideModal();
        }
    }
    catch (error) {
        _logger_logger__WEBPACK_IMPORTED_MODULE_10__["default"].error('保存设置失败', error);
    }
}
/**
 * 显示模态框
 */
function showModal() {
    // 防止重复创建
    if (isModalVisible()) {
        return;
    }
    try {
        // 注入样式
        injectStyles();
        // 创建模态框内容
        const content = createModalContent();
        // 创建模态框
        const modalHTML = (0,_modal_html__WEBPACK_IMPORTED_MODULE_1__.createModalHTML)('JS Cookie Monitor 配置', content);
        // 使用 DOMParser 来避免 TrustedHTML 错误
        const parser = new DOMParser();
        const doc = parser.parseFromString(modalHTML.trim(), 'text/html');
        modalInstance = doc.body.firstChild;
        // 添加到文档
        document.body.appendChild(modalInstance);
        // 防止body滚动
        document.body.style.overflow = 'hidden';
        // 绑定事件
        bindModalEvents(modalInstance);
        // 初始化标签页
        initTabs();
    }
    catch (error) {
        _logger_logger__WEBPACK_IMPORTED_MODULE_10__["default"].error('显示模态框失败', error);
    }
}
/**
 * 初始化标签页
 */
function initTabs() {
    try {
        // 查找模态框内容容器
        const content = document.querySelector('.jscookie-modal-content');
        if (content && content instanceof HTMLElement) {
            // 创建标签页
            new _tabs__WEBPACK_IMPORTED_MODULE_2__.Tabs(content, [
                { id: 'jscookie-tab-breakpoints', title: '<i class="fas fa-bug"></i> 断点列表', content: (0,_views_breakpoints__WEBPACK_IMPORTED_MODULE_4__.createBreakpointsView)(), active: true },
                { id: 'jscookie-tab-settings', title: '<i class="fas fa-cog"></i> 全局设置', content: (0,_views_settings__WEBPACK_IMPORTED_MODULE_5__.createSettingsView)() },
                { id: 'jscookie-tab-about', title: '<i class="fas fa-info-circle"></i> 关于', content: (0,_views_about__WEBPACK_IMPORTED_MODULE_6__.createAboutView)() }
            ]);
        }
    }
    catch (error) {
        _logger_logger__WEBPACK_IMPORTED_MODULE_10__["default"].error('初始化标签页失败', error);
    }
}
/**
 * 隐藏模态框
 */
function hideModal() {
    if (modalInstance) {
        // 恢复body滚动
        document.body.style.overflow = '';
        // 移除模态框
        modalInstance.remove();
        modalInstance = null;
    }
}
/**
 * 检查模态框是否可见
 */
function isModalVisible() {
    return !!modalInstance && document.body.contains(modalInstance);
}
/**
 * 显示添加规则表单
 */
function showAddRuleForm() {
    try {
        _logger_logger__WEBPACK_IMPORTED_MODULE_10__["default"].info('显示添加规则表单');
        // 创建规则表单HTML
        const formHTML = createRuleFormHTML();
        // 查找断点表单容器
        const formContainer = document.querySelector('.jscookie-breakpoint-form');
        if (formContainer) {
            // 使用 DOMParser 来避免 TrustedHTML 错误
            const parser = new DOMParser();
            const doc = parser.parseFromString(formHTML, 'text/html');
            const formElement = doc.body.firstChild;
            // 替换现有内容
            formContainer.innerHTML = '';
            formContainer.appendChild(formElement);
            // 绑定表单事件
            bindRuleFormEvents(formContainer);
        }
    }
    catch (error) {
        _logger_logger__WEBPACK_IMPORTED_MODULE_10__["default"].error('显示添加规则表单失败', error);
    }
}
/**
 * 编辑规则
 * @param index 规则索引
 */
function editRule(index) {
    _logger_logger__WEBPACK_IMPORTED_MODULE_10__["default"].info(`编辑规则 ${index}`);
    // TODO: 实现编辑规则功能
}
/**
 * 删除规则
 * @param index 规则索引
 */
function deleteRule(index) {
    _logger_logger__WEBPACK_IMPORTED_MODULE_10__["default"].info(`删除规则 ${index}`);
    // TODO: 实现删除规则功能
}
/**
 * 创建规则表单HTML
 */
function createRuleFormHTML() {
    return `
        <div class="jscookie-rule-form">
            <h4 class="jscookie-rule-form-title">添加新的断点规则</h4>

            <div class="jscookie-form-row">
                <label for="rule-type">规则类型</label>
                <select id="rule-type" name="ruleType">
                    <option value="string">字符串匹配</option>
                    <option value="regex">正则表达式</option>
                    <option value="object">高级规则</option>
                </select>
            </div>

            <div class="jscookie-form-row">
                <label for="rule-value">规则值</label>
                <input type="text" id="rule-value" name="ruleValue" placeholder="请输入规则值" />
            </div>

            <div class="jscookie-form-actions">
                <button type="button" class="jscookie-btn jscookie-btn-secondary jscookie-cancel-rule-btn">取消</button>
                <button type="button" class="jscookie-btn jscookie-btn-primary jscookie-save-rule-btn">保存</button>
            </div>
        </div>
    `;
}
/**
 * 绑定规则表单事件
 * @param container 表单容器
 */
function bindRuleFormEvents(container) {
    // 取消按钮
    const cancelBtn = container.querySelector('.jscookie-cancel-rule-btn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            hideRuleForm();
        });
    }
    // 保存按钮
    const saveBtn = container.querySelector('.jscookie-save-rule-btn');
    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            saveRule();
        });
    }
}
/**
 * 隐藏规则表单
 */
function hideRuleForm() {
    const formContainer = document.querySelector('.jscookie-breakpoint-form');
    if (formContainer) {
        formContainer.innerHTML = `
            <div class="jscookie-form-row">
                <button class="jscookie-btn jscookie-btn-primary jscookie-add-breakpoint-btn">
                    添加新规则
                </button>
            </div>
        `;
        // 重新绑定添加按钮事件
        const addBtn = formContainer.querySelector('.jscookie-add-breakpoint-btn');
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                showAddRuleForm();
            });
        }
    }
}
/**
 * 保存规则
 */
function saveRule() {
    try {
        const ruleTypeSelect = document.querySelector('#rule-type');
        const ruleValueInput = document.querySelector('#rule-value');
        if (!ruleTypeSelect || !ruleValueInput) {
            _logger_logger__WEBPACK_IMPORTED_MODULE_10__["default"].error('找不到表单元素');
            return;
        }
        const ruleType = ruleTypeSelect.value;
        const ruleValue = ruleValueInput.value.trim();
        if (!ruleValue) {
            alert('请输入规则值');
            return;
        }
        _logger_logger__WEBPACK_IMPORTED_MODULE_10__["default"].info(`保存规则: 类型=${ruleType}, 值=${ruleValue}`);
        // TODO: 实现保存规则到配置的功能
        // 暂时显示成功消息
        alert('规则保存成功！（注意：当前为演示版本，规则不会真正保存）');
        // 隐藏表单
        hideRuleForm();
    }
    catch (error) {
        _logger_logger__WEBPACK_IMPORTED_MODULE_10__["default"].error('保存规则失败', error);
        alert('保存规则失败，请查看控制台错误信息');
    }
}


/***/ }),
/* 26 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   modalStyles: () => (/* binding */ modalStyles)
/* harmony export */ });
/**
 * 模态框样式
 */
const modalStyles = `
    /* 模态框背景遮罩 */
    .jscookie-modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, rgba(79, 125, 255, 0.1), rgba(255, 107, 107, 0.1)),
                    rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        animation: jscookie-fadeIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    /* 模态框容器 */
    .jscookie-modal {
        background: linear-gradient(145deg, #ffffff, #f8f9fa);
        border-radius: 16px;
        box-shadow:
            0 20px 40px rgba(0, 0, 0, 0.15),
            0 8px 16px rgba(0, 0, 0, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.8);
        width: 90%;
        max-width: 850px;
        max-height: 90vh;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        position: relative;
        border: 1px solid rgba(255, 255, 255, 0.2);
        animation: jscookie-modalSlideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    /* 模态框头部 */
    .jscookie-modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px 24px;
        background: linear-gradient(to right, #4f7dff, #6a8fff);
        border-bottom: none;
        position: relative;
    }

    .jscookie-modal-title {
        font-size: 20px;
        font-weight: 600;
        color: white;
        margin: 0;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
        letter-spacing: 0.5px;
    }

    .jscookie-modal-close {
        background: rgba(255, 255, 255, 0.2);
        border: none;
        cursor: pointer;
        font-size: 18px;
        color: white;
        padding: 0;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: all 0.2s ease;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .jscookie-modal-close:hover {
        background-color: rgba(255, 255, 255, 0.3);
        transform: scale(1.05);
    }
    
    /* 模态框内容区 */
    .jscookie-modal-content {
        flex: 1;
        overflow: auto;
        padding: 0;
        background-color: #ffffff;
        scrollbar-width: thin;
        scrollbar-color: #d1d5db #f3f4f6;
    }

    .jscookie-modal-content::-webkit-scrollbar {
        width: 8px;
    }

    .jscookie-modal-content::-webkit-scrollbar-track {
        background: #f3f4f6;
        border-radius: 4px;
    }

    .jscookie-modal-content::-webkit-scrollbar-thumb {
        background-color: #d1d5db;
        border-radius: 4px;
        border: 2px solid #f3f4f6;
    }

    /* 模态框底部 */
    .jscookie-modal-footer {
        display: flex;
        justify-content: flex-end;
        padding: 18px 24px;
        background: #f8f9fa;
        border-top: 1px solid rgba(0, 0, 0, 0.05);
        gap: 16px;
    }

    /* 按钮样式 */
    .jscookie-btn {
        padding: 10px 20px;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        border: none;
        transition: all 0.2s ease;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        letter-spacing: 0.3px;
    }

    .jscookie-btn-primary {
        background: linear-gradient(to right, #4f7dff, #6a8fff);
        color: white;
    }

    .jscookie-btn-primary:hover {
        background: linear-gradient(to right, #3b6af8, #5a7fff);
        transform: translateY(-1px);
        box-shadow: 0 4px 8px rgba(79, 125, 255, 0.3);
    }

    .jscookie-btn-secondary {
        background-color: #f5f7fa;
        color: #4a5568;
        border: 1px solid rgba(0, 0, 0, 0.05);
    }

    .jscookie-btn-secondary:hover {
        background-color: #edf2f7;
        color: #2d3748;
        transform: translateY(-1px);
    }
    
    /* 响应式调整 */
    @media (max-width: 576px) {
        .jscookie-modal {
            width: 95%;
            max-height: 95vh;
        }

        .jscookie-modal-header,
        .jscookie-modal-footer {
            padding: 16px 20px;
        }

        .jscookie-btn {
            padding: 8px 16px;
        }
    }

    /* 动画定义 */
    @keyframes jscookie-fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    @keyframes jscookie-modalSlideIn {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    /* 表单元素美化 */
    .jscookie-form-row {
        margin-bottom: 16px;
    }

    .jscookie-form-row label {
        display: block;
        margin-bottom: 6px;
        font-weight: 500;
        color: #4a5568;
    }

    .jscookie-form-row input[type="text"],
    .jscookie-form-row input[type="number"],
    .jscookie-form-row select {
        width: 100%;
        padding: 10px 12px;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        background-color: #f8fafc;
        transition: all 0.2s ease;
        font-size: 14px;
    }

    .jscookie-form-row input[type="text"]:focus,
    .jscookie-form-row input[type="number"]:focus,
    .jscookie-form-row select:focus {
        border-color: #4f7dff;
        box-shadow: 0 0 0 3px rgba(79, 125, 255, 0.2);
        outline: none;
        background-color: #fff;
    }

    .jscookie-form-row.checkbox-row {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .jscookie-form-row.checkbox-row input[type="checkbox"] {
        width: 18px;
        height: 18px;
        accent-color: #4f7dff;
    }

    .jscookie-form-row.checkbox-row label {
        margin-bottom: 0;
        cursor: pointer;
    }
`;


/***/ }),
/* 27 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createModalHTML: () => (/* binding */ createModalHTML)
/* harmony export */ });
/**
 * 生成模态框HTML
 * @param title 模态框标题
 * @param content 模态框内容
 * @returns 模态框HTML字符串
 */
function createModalHTML(title = 'JS Cookie Monitor 配置', content = '') {
    return `
        <div class="jscookie-modal-overlay jscookie-ui">
            <div class="jscookie-modal">
                <div class="jscookie-modal-header">
                    <h2 class="jscookie-modal-title">${title}</h2>
                    <button class="jscookie-modal-close" aria-label="关闭">×</button>
                </div>
                <div class="jscookie-modal-content">
                    ${content}
                </div>
                <div class="jscookie-modal-footer">
                    <button class="jscookie-btn jscookie-btn-secondary jscookie-cancel-btn">取消</button>
                    <button class="jscookie-btn jscookie-btn-primary jscookie-save-btn">保存</button>
                </div>
            </div>
        </div>
    `;
}


/***/ }),
/* 28 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Tabs: () => (/* reexport safe */ _tabs__WEBPACK_IMPORTED_MODULE_0__.Tabs)
/* harmony export */ });
/* harmony import */ var _tabs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(29);



/***/ }),
/* 29 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Tabs: () => (/* binding */ Tabs),
/* harmony export */   createTabsHTML: () => (/* reexport safe */ _tabs_html__WEBPACK_IMPORTED_MODULE_1__.createTabsHTML)
/* harmony export */ });
/* harmony import */ var _tabs_css__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(30);
/* harmony import */ var _tabs_html__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(31);


/**
 * 标签页组件
 */
class Tabs {
    /**
     * 创建标签页组件
     * @param container 容器元素或选择器
     * @param tabs 标签页配置数组
     */
    constructor(container, tabs = []) {
        this.container = null;
        this.tabs = [];
        this.activeTabId = '';
        this.tabs = tabs;
        if (typeof container === 'string') {
            this.container = document.querySelector(container);
        }
        else {
            this.container = container;
        }
        if (!this.container) {
            throw new Error('无法找到标签页容器元素');
        }
        this.init();
    }
    /**
     * 初始化标签页
     */
    init() {
        // 注入样式
        this.injectStyles();
        // 渲染HTML
        this.render();
        // 绑定事件
        this.bindEvents();
        // 设置初始活动标签
        const activeTab = this.tabs.find(tab => tab.active);
        if (activeTab) {
            this.activeTabId = activeTab.id;
        }
        else if (this.tabs.length > 0) {
            this.activeTabId = this.tabs[0].id;
        }
    }
    /**
     * 注入样式
     */
    injectStyles() {
        if (!document.querySelector('#jscookie-tabs-styles')) {
            const style = document.createElement('style');
            style.id = 'jscookie-tabs-styles';
            style.textContent = _tabs_css__WEBPACK_IMPORTED_MODULE_0__.tabsStyles;
            document.head.appendChild(style);
        }
    }
    /**
     * 渲染标签页HTML
     */
    render() {
        if (this.container) {
            // 使用 DOMParser 来避免 TrustedHTML 错误
            const tabsHTML = (0,_tabs_html__WEBPACK_IMPORTED_MODULE_1__.createTabsHTML)(this.tabs);
            const parser = new DOMParser();
            const doc = parser.parseFromString(tabsHTML, 'text/html');
            // 清空容器并添加新内容
            this.container.innerHTML = '';
            while (doc.body.firstChild) {
                this.container.appendChild(doc.body.firstChild);
            }
        }
    }
    /**
     * 绑定事件
     */
    bindEvents() {
        if (!this.container)
            return;
        // 获取所有标签按钮
        const tabButtons = this.container.querySelectorAll('.jscookie-tab-btn');
        // 为每个标签按钮添加点击事件
        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const tabId = button.getAttribute('data-tab-id');
                if (tabId) {
                    this.activateTab(tabId);
                }
            });
        });
    }
    /**
     * 激活指定标签
     * @param tabId 标签ID
     */
    activateTab(tabId) {
        if (!this.container)
            return;
        // 设置当前活动标签ID
        this.activeTabId = tabId;
        // 获取所有标签按钮和面板
        const tabButtons = this.container.querySelectorAll('.jscookie-tab-btn');
        const tabPanels = this.container.querySelectorAll('.jscookie-tab-panel');
        // 取消所有标签的活动状态
        tabButtons.forEach(button => {
            button.classList.remove('active');
            button.setAttribute('aria-selected', 'false');
        });
        tabPanels.forEach(panel => {
            panel.classList.remove('active');
            panel.setAttribute('aria-hidden', 'true');
        });
        // 激活当前标签
        const activeButton = this.container.querySelector(`.jscookie-tab-btn[data-tab-id="${tabId}"]`);
        const activePanel = this.container.querySelector(`#${tabId}`);
        if (activeButton) {
            activeButton.classList.add('active');
            activeButton.setAttribute('aria-selected', 'true');
        }
        if (activePanel) {
            activePanel.classList.add('active');
            activePanel.setAttribute('aria-hidden', 'false');
        }
    }
    /**
     * 获取当前活动标签ID
     */
    getActiveTabId() {
        return this.activeTabId;
    }
    /**
     * 获取容器元素
     */
    getContainer() {
        return this.container;
    }
}
/**
 * 导出标签页相关函数和类型
 */



/***/ }),
/* 30 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   tabsStyles: () => (/* binding */ tabsStyles)
/* harmony export */ });
/**
 * 标签页样式
 */
const tabsStyles = `
    /* 标签页导航 */
    .jscookie-tabs-nav {
        display: flex;
        overflow-x: auto;
        background: linear-gradient(to bottom, #ffffff, #f8f9fa);
        border-bottom: 1px solid rgba(0, 0, 0, 0.08);
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
        position: relative;
    }

    /* 隐藏滚动条但保留功能 */
    .jscookie-tabs-nav::-webkit-scrollbar {
        height: 0;
    }

    /* 标签按钮 */
    .jscookie-tab-btn {
        padding: 14px 20px;
        background: none;
        border: none;
        font-size: 14px;
        font-weight: 500;
        color: #6b7280;
        cursor: pointer;
        white-space: nowrap;
        position: relative;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        border-radius: 8px 8px 0 0;
        margin: 0 2px;
    }

    /* 图标样式 */
    .jscookie-tab-btn i {
        margin-right: 8px;
        font-size: 14px;
        transition: transform 0.2s ease;
    }

    .jscookie-tab-btn:hover {
        color: #4f7dff;
        background: linear-gradient(to bottom, rgba(79, 125, 255, 0.05), rgba(79, 125, 255, 0.02));
        transform: translateY(-1px);
    }

    .jscookie-tab-btn:hover i {
        transform: scale(1.1);
    }

    /* 活动标签按钮 */
    .jscookie-tab-btn.active {
        color: #4f7dff;
        background: linear-gradient(to bottom, #ffffff, #f8fafc);
        box-shadow:
            0 -2px 8px rgba(79, 125, 255, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.8);
        font-weight: 600;
    }

    /* 活动标签下划线 */
    .jscookie-tab-btn.active::after {
        content: '';
        position: absolute;
        bottom: -1px;
        left: 50%;
        transform: translateX(-50%);
        width: 60%;
        height: 3px;
        background: linear-gradient(to right, #4f7dff, #6a8fff);
        border-radius: 2px 2px 0 0;
        box-shadow: 0 -1px 3px rgba(79, 125, 255, 0.3);
    }
    
    /* 标签内容容器 */
    .jscookie-tabs-content {
        height: 100%;
        overflow: auto;
        background-color: #ffffff;
        position: relative;
    }

    /* 标签面板 */
    .jscookie-tab-panel {
        padding: 24px;
        display: none;
        height: 100%;
        overflow: auto;
        opacity: 0;
        transform: translateY(10px);
        transition: opacity 0.3s ease, transform 0.3s ease;
    }

    /* 活动标签面板 */
    .jscookie-tab-panel.active {
        display: block;
        opacity: 1;
        transform: translateY(0);
        animation: jscookie-fadeInPanel 0.3s ease forwards;
    }

    @keyframes jscookie-fadeInPanel {
        from {
            opacity: 0;
            transform: translateY(10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    /* 视图标题样式 */
    .jscookie-view-header {
        margin-bottom: 24px;
        border-bottom: 1px solid rgba(0, 0, 0, 0.05);
        padding-bottom: 16px;
    }

    .jscookie-view-header h3 {
        font-size: 18px;
        font-weight: 600;
        color: #2d3748;
        margin: 0 0 8px 0;
    }

    .jscookie-description {
        color: #718096;
        font-size: 14px;
        line-height: 1.5;
        margin: 0;
    }

    /* 表单部分标题 */
    .jscookie-form-section {
        margin-bottom: 24px;
        background: #f8fafc;
        padding: 16px;
        border-radius: 12px;
        border: 1px solid rgba(0, 0, 0, 0.05);
    }

    .jscookie-form-section h4 {
        font-size: 16px;
        font-weight: 600;
        color: #4a5568;
        margin: 0 0 16px 0;
        padding-bottom: 8px;
        border-bottom: 1px solid rgba(0, 0, 0, 0.05);
    }
`;


/***/ }),
/* 31 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createTabsHTML: () => (/* binding */ createTabsHTML)
/* harmony export */ });
/**
 * 生成标签页HTML
 * @param tabs 标签页配置数组
 * @returns 标签页HTML字符串
 */
function createTabsHTML(tabs) {
    // 确保至少有一个标签被设置为活动状态
    const hasActiveTab = tabs.some(tab => tab.active);
    if (!hasActiveTab && tabs.length > 0) {
        tabs[0].active = true;
    }
    return `
        <div class="jscookie-tabs">
            <div class="jscookie-tabs-nav">
                ${tabs.map(tab => `
                    <button class="jscookie-tab-btn${tab.active ? ' active' : ''}" 
                            data-tab-id="${tab.id}" 
                            aria-selected="${tab.active ? 'true' : 'false'}"
                            role="tab">
                        ${tab.title}
                    </button>
                `).join('')}
            </div>
            <div class="jscookie-tabs-content">
                ${tabs.map(tab => `
                    <div class="jscookie-tab-panel${tab.active ? ' active' : ''}" 
                         id="${tab.id}" 
                         role="tabpanel"
                         aria-hidden="${tab.active ? 'false' : 'true'}">
                        ${tab.content}
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}


/***/ }),
/* 32 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createBreakpointsView: () => (/* reexport safe */ _breakpoints__WEBPACK_IMPORTED_MODULE_0__.createBreakpointsView)
/* harmony export */ });
/* harmony import */ var _breakpoints__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(33);



/***/ }),
/* 33 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createBreakpointsView: () => (/* binding */ createBreakpointsView)
/* harmony export */ });
/* harmony import */ var _cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2);
/* harmony import */ var _logger_logger__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(3);


/**
 * 创建断点列表视图
 * @returns 断点列表HTML字符串
 */
function createBreakpointsView() {
    try {
        return `
            <div class="jscookie-breakpoints-view">
                <div class="jscookie-view-header">
                    <h3>Cookie断点规则配置</h3>
                    <p class="jscookie-description">
                        在这里配置触发断点的Cookie规则，支持字符串匹配和正则表达式。
                    </p>
                </div>
                
                <div class="jscookie-breakpoint-list">
                    ${generateBreakpointsList()}
                </div>
                
                <div class="jscookie-breakpoint-form">
                    <div class="jscookie-form-row">
                        <button class="jscookie-btn jscookie-btn-primary jscookie-add-breakpoint-btn">
                            添加新规则
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    catch (error) {
        _logger_logger__WEBPACK_IMPORTED_MODULE_1__["default"].error('创建断点列表视图失败', error);
        return '<div class="jscookie-error">加载断点列表失败</div>';
    }
}
/**
 * 生成断点规则列表HTML
 * @returns 断点规则列表HTML字符串
 */
function generateBreakpointsList() {
    if (!_cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__.debuggerRules || _cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__.debuggerRules.length === 0) {
        return `
            <div class="jscookie-empty-list">
                <p>暂无断点规则，点击下方按钮添加。</p>
            </div>
        `;
    }
    const ruleItems = _cookie_monitor_config__WEBPACK_IMPORTED_MODULE_0__.debuggerRules.map((rule, index) => {
        let ruleDisplayText = '';
        // 根据规则类型生成显示文本
        if (typeof rule === 'string') {
            ruleDisplayText = `Cookie名称包含: "${rule}"`;
        }
        else if (rule instanceof RegExp) {
            ruleDisplayText = `Cookie名称匹配正则: ${rule.toString()}`;
        }
        else if (typeof rule === 'object') {
            // 对象类型规则
            ruleDisplayText = formatObjectRule(rule);
        }
        return `
            <div class="jscookie-breakpoint-item" data-index="${index}">
                <div class="jscookie-breakpoint-content">
                    ${ruleDisplayText}
                </div>
                <div class="jscookie-breakpoint-actions">
                    <button class="jscookie-btn jscookie-btn-secondary jscookie-edit-rule-btn" data-index="${index}">
                        编辑
                    </button>
                    <button class="jscookie-btn jscookie-btn-secondary jscookie-delete-rule-btn" data-index="${index}">
                        删除
                    </button>
                </div>
            </div>
        `;
    }).join('');
    return `
        <div class="jscookie-breakpoint-items">
            ${ruleItems}
        </div>
    `;
}
/**
 * 格式化对象类型的规则为可读文本
 * @param rule 规则对象
 * @returns 格式化后的规则文本
 */
function formatObjectRule(rule) {
    try {
        const parts = [];
        // 检查事件类型
        if (rule.events) {
            parts.push(`事件: ${rule.events}`);
        }
        // 检查Cookie名称
        if (rule.name) {
            if (typeof rule.name === 'string') {
                parts.push(`Cookie名称: "${rule.name}"`);
            }
            else if (rule.name instanceof RegExp) {
                parts.push(`Cookie名称匹配: ${rule.name.toString()}`);
            }
        }
        // 检查Cookie值
        if (rule.value) {
            if (typeof rule.value === 'string') {
                parts.push(`Cookie值: "${rule.value}"`);
            }
            else if (rule.value instanceof RegExp) {
                parts.push(`Cookie值匹配: ${rule.value.toString()}`);
            }
        }
        return parts.join(', ');
    }
    catch (error) {
        return '无效规则';
    }
}


/***/ }),
/* 34 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createSettingsView: () => (/* reexport safe */ _settings__WEBPACK_IMPORTED_MODULE_0__.createSettingsView)
/* harmony export */ });
/* harmony import */ var _settings__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(35);



/***/ }),
/* 35 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createSettingsView: () => (/* binding */ createSettingsView)
/* harmony export */ });
/* harmony import */ var _logger_logger__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(3);
/* harmony import */ var _cookie_monitor_config__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2);


/**
 * 创建设置视图
 * @returns 设置视图HTML字符串
 */
function createSettingsView() {
    try {
        const fontSize = (0,_cookie_monitor_config__WEBPACK_IMPORTED_MODULE_1__.getConsoleLogFontSize)();
        const ignoreUnchanged = (0,_cookie_monitor_config__WEBPACK_IMPORTED_MODULE_1__.getIgnoreUpdateButNotChanged)();
        return `
            <div class="jscookie-settings-view">
                <div class="jscookie-view-header">
                    <h3>全局设置</h3>
                    <p class="jscookie-description">
                        配置JS Cookie Monitor的全局设置。
                    </p>
                </div>
                
                <form class="jscookie-settings-form">
                    <div class="jscookie-form-section">
                        <h4>日志设置</h4>
                        
                        <div class="jscookie-form-row">
                            <label for="console-font-size">控制台日志字体大小</label>
                            <input type="number" id="console-font-size" name="fontSize" min="8" max="24" value="${fontSize}" />
                            <span class="jscookie-form-hint">px</span>
                        </div>
                        
                        <div class="jscookie-form-row">
                            <label for="log-level">日志级别</label>
                            <select id="log-level" name="logLevel">
                                <option value="debug">调试 (DEBUG)</option>
                                <option value="info" selected>信息 (INFO)</option>
                                <option value="warn">警告 (WARN)</option>
                                <option value="error">错误 (ERROR)</option>
                                <option value="none">关闭 (NONE)</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="jscookie-form-section">
                        <h4>Cookie监控设置</h4>
                        
                        <div class="jscookie-form-row checkbox-row">
                            <input type="checkbox" id="ignore-unchanged" name="ignoreUnchanged" ${ignoreUnchanged ? 'checked' : ''} />
                            <label for="ignore-unchanged">忽略值未变化的Cookie更新</label>
                        </div>
                        
                        <div class="jscookie-form-row checkbox-row">
                            <input type="checkbox" id="monitor-read" name="monitorRead" />
                            <label for="monitor-read">监控Cookie读取操作</label>
                        </div>
                    </div>
                </form>
            </div>
        `;
    }
    catch (error) {
        _logger_logger__WEBPACK_IMPORTED_MODULE_0__["default"].error('创建设置视图失败', error);
        return '<div class="jscookie-error">加载设置失败</div>';
    }
}


/***/ }),
/* 36 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createAboutView: () => (/* reexport safe */ _about__WEBPACK_IMPORTED_MODULE_0__.createAboutView)
/* harmony export */ });
/* harmony import */ var _about__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(37);



/***/ }),
/* 37 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createAboutView: () => (/* binding */ createAboutView)
/* harmony export */ });
/**
 * 创建关于视图
 * @returns 关于视图HTML字符串
 */
function createAboutView() {
    const version = '0.11';
    return `
        <div class="jscookie-about-view">
            <div class="jscookie-view-header">
                <h3>关于</h3>
            </div>
            
            <div class="jscookie-about-content">
                <div class="jscookie-about-logo">
                    <div class="jscookie-logo">🍪</div>
                    <h2>JS Cookie Monitor/Debugger Hook</h2>
                    <div class="jscookie-version">v${version}</div>
                </div>
                
                <p class="jscookie-about-description">
                    JS Cookie Monitor/Debugger Hook是一个用于监控和调试网页中JavaScript对Cookie操作的工具。
                    它可以帮助开发人员跟踪Cookie的读取、添加、修改和删除操作，并支持在特定条件下设置断点。
                </p>
                
                <div class="jscookie-about-section">
                    <h4>主要功能</h4>
                    <ul>
                        <li>实时监控Cookie的添加、修改和删除操作</li>
                        <li>支持根据Cookie名称和值设置断点</li>
                        <li>支持使用正则表达式匹配Cookie</li>
                        <li>彩色日志输出，便于区分不同操作</li>
                        <li>支持配置忽略值未变化的Cookie更新</li>
                    </ul>
                </div>
                
                <div class="jscookie-about-section">
                    <h4>使用说明</h4>
                    <p>
                        通过油猴菜单或快捷键（Ctrl/Cmd + Shift + J）打开配置面板，
                        在"断点列表"标签页中添加或管理断点规则，在"全局设置"中调整工具配置。
                    </p>
                </div>
                
                <div class="jscookie-about-footer">
                    <p>
                        作者: <a href="https://github.com/CC11001100" target="_blank">CC11001100</a> |
                        <a href="https://github.com/CC11001100/js-cookie-monitor-debugger-hook" target="_blank">GitHub仓库</a>
                    </p>
                    <p class="jscookie-copyright">© 2023 CC11001100. MIT License.</p>
                </div>
            </div>
        </div>
    `;
}


/***/ }),
/* 38 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   breakpointsStyles: () => (/* binding */ breakpointsStyles)
/* harmony export */ });
/**
 * 断点列表视图样式
 */
const breakpointsStyles = `
    /* 断点列表容器 */
    .jscookie-breakpoints-view {
        padding-bottom: 16px;
    }
    
    /* 空列表提示 */
    .jscookie-empty-list {
        background: #f8fafc;
        border-radius: 12px;
        padding: 32px 24px;
        text-align: center;
        margin: 24px 0;
        border: 1px dashed #cbd5e0;
    }
    
    .jscookie-empty-list p {
        color: #718096;
        font-size: 15px;
        margin: 0;
    }
    
    /* 断点列表 */
    .jscookie-breakpoint-list {
        margin-bottom: 24px;
    }
    
    .jscookie-breakpoint-items {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }
    
    /* 断点项 */
    .jscookie-breakpoint-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px;
        background: #f8fafc;
        border-radius: 12px;
        border: 1px solid rgba(0, 0, 0, 0.05);
        transition: all 0.2s ease;
        position: relative;
        overflow: hidden;
    }
    
    .jscookie-breakpoint-item::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        height: 100%;
        width: 4px;
        background: linear-gradient(to bottom, #4f7dff, #6a8fff);
        border-radius: 2px 0 0 2px;
        opacity: 0.8;
    }
    
    .jscookie-breakpoint-item:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        transform: translateY(-2px);
        border-color: rgba(79, 125, 255, 0.2);
    }
    
    /* 断点内容 */
    .jscookie-breakpoint-content {
        flex: 1;
        padding: 0 16px;
        font-size: 14px;
        color: #4a5568;
        font-weight: 500;
        line-height: 1.5;
    }
    
    /* 断点操作按钮 */
    .jscookie-breakpoint-actions {
        display: flex;
        gap: 8px;
    }
    
    .jscookie-breakpoint-actions .jscookie-btn {
        padding: 6px 12px;
        font-size: 13px;
    }
    
    .jscookie-edit-rule-btn {
        color: #4f7dff !important;
        background-color: rgba(79, 125, 255, 0.1) !important;
        border: 1px solid rgba(79, 125, 255, 0.2) !important;
    }
    
    .jscookie-edit-rule-btn:hover {
        background-color: rgba(79, 125, 255, 0.15) !important;
    }
    
    .jscookie-delete-rule-btn {
        color: #e53e3e !important;
        background-color: rgba(229, 62, 62, 0.1) !important;
        border: 1px solid rgba(229, 62, 62, 0.2) !important;
    }
    
    .jscookie-delete-rule-btn:hover {
        background-color: rgba(229, 62, 62, 0.15) !important;
    }
    
    /* 添加规则按钮 */
    .jscookie-add-breakpoint-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        padding: 12px 16px;
        font-size: 15px;
        border-radius: 12px;
        transition: all 0.2s ease;
        position: relative;
        overflow: hidden;
    }
    
    .jscookie-add-breakpoint-btn::before {
        content: '+';
        margin-right: 8px;
        font-size: 18px;
        font-weight: 600;
    }
    
    .jscookie-add-breakpoint-btn:hover {
        transform: translateY(-2px);
    }
    
    /* 规则表单 */
    .jscookie-rule-form {
        background: #f8fafc;
        border-radius: 12px;
        padding: 20px;
        margin-top: 24px;
        border: 1px solid rgba(0, 0, 0, 0.05);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }
    
    .jscookie-rule-form-title {
        font-size: 16px;
        font-weight: 600;
        color: #2d3748;
        margin: 0 0 16px 0;
        padding-bottom: 12px;
        border-bottom: 1px solid rgba(0, 0, 0, 0.05);
    }
    
    /* 表单操作按钮 */
    .jscookie-form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        margin-top: 24px;
    }
`;


/***/ }),
/* 39 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   settingsStyles: () => (/* binding */ settingsStyles)
/* harmony export */ });
/**
 * 设置视图样式
 */
const settingsStyles = `
    /* 设置视图容器 */
    .jscookie-settings-view {
        padding-bottom: 16px;
    }
    
    /* 设置表单 */
    .jscookie-settings-form {
        display: flex;
        flex-direction: column;
        gap: 24px;
    }
    
    /* 表单提示文本 */
    .jscookie-form-hint {
        color: #718096;
        font-size: 13px;
        margin-left: 8px;
        font-weight: 500;
    }
    
    /* 输入框组合 */
    .jscookie-input-group {
        display: flex;
        align-items: center;
        gap: 8px;
    }
    
    .jscookie-input-group input {
        flex: 1;
    }
    
    /* 数字输入框特殊样式 */
    input[type="number"] {
        max-width: 120px;
    }
    
    /* 选择框样式 */
    select {
        appearance: none;
        background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e");
        background-position: right 8px center;
        background-repeat: no-repeat;
        background-size: 16px;
        padding-right: 32px;
    }
    
    /* 复选框样式美化 */
    input[type="checkbox"] {
        width: 20px;
        height: 20px;
        border-radius: 6px;
        border: 2px solid #cbd5e0;
        background-color: #fff;
        cursor: pointer;
        position: relative;
        transition: all 0.2s ease;
    }
    
    input[type="checkbox"]:checked {
        background-color: #4f7dff;
        border-color: #4f7dff;
    }
    
    input[type="checkbox"]:checked::before {
        content: '✓';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        color: white;
        font-size: 12px;
        font-weight: 600;
    }
    
    input[type="checkbox"]:hover {
        border-color: #4f7dff;
        box-shadow: 0 0 0 3px rgba(79, 125, 255, 0.1);
    }
    
    /* 复选框行样式 */
    .jscookie-form-row.checkbox-row {
        background: #f8fafc;
        padding: 12px 16px;
        border-radius: 8px;
        border: 1px solid rgba(0, 0, 0, 0.05);
        transition: all 0.2s ease;
    }
    
    .jscookie-form-row.checkbox-row:hover {
        background: #f1f5f9;
        border-color: rgba(79, 125, 255, 0.2);
    }
    
    .jscookie-form-row.checkbox-row label {
        font-weight: 500;
        color: #4a5568;
        cursor: pointer;
        user-select: none;
    }
    
    /* 错误状态 */
    .jscookie-error {
        background: #fed7d7;
        color: #c53030;
        padding: 16px;
        border-radius: 8px;
        border: 1px solid #feb2b2;
        text-align: center;
        font-weight: 500;
    }
    
    /* 成功状态 */
    .jscookie-success {
        background: #c6f6d5;
        color: #2f855a;
        padding: 16px;
        border-radius: 8px;
        border: 1px solid #9ae6b4;
        text-align: center;
        font-weight: 500;
    }
    
    /* 信息提示 */
    .jscookie-info {
        background: #bee3f8;
        color: #2c5282;
        padding: 16px;
        border-radius: 8px;
        border: 1px solid #90cdf4;
        text-align: center;
        font-weight: 500;
    }
    
    /* 警告提示 */
    .jscookie-warning {
        background: #faf089;
        color: #744210;
        padding: 16px;
        border-radius: 8px;
        border: 1px solid #f6e05e;
        text-align: center;
        font-weight: 500;
    }
`;


/***/ }),
/* 40 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   aboutStyles: () => (/* binding */ aboutStyles)
/* harmony export */ });
/**
 * 关于页面样式
 */
const aboutStyles = `
    /* 关于页面容器 */
    .jscookie-about-view {
        padding-bottom: 16px;
    }
    
    /* 关于内容 */
    .jscookie-about-content {
        text-align: center;
        padding: 20px 0;
    }
    
    /* Logo区域 */
    .jscookie-about-logo {
        margin-bottom: 32px;
    }
    
    .jscookie-logo {
        font-size: 48px;
        margin-bottom: 16px;
        display: inline-block;
        animation: jscookie-logoFloat 3s ease-in-out infinite;
    }
    
    @keyframes jscookie-logoFloat {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-8px); }
    }
    
    .jscookie-about-logo h2 {
        font-size: 24px;
        font-weight: 700;
        color: #2d3748;
        margin: 0 0 8px 0;
        background: linear-gradient(135deg, #4f7dff, #6a8fff);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
    }
    
    .jscookie-version {
        display: inline-block;
        background: linear-gradient(135deg, #4f7dff, #6a8fff);
        color: white;
        padding: 4px 12px;
        border-radius: 16px;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.5px;
        box-shadow: 0 2px 4px rgba(79, 125, 255, 0.3);
    }
    
    /* 描述文本 */
    .jscookie-about-description {
        font-size: 16px;
        line-height: 1.6;
        color: #4a5568;
        margin: 0 0 32px 0;
        text-align: left;
        background: #f8fafc;
        padding: 20px;
        border-radius: 12px;
        border-left: 4px solid #4f7dff;
    }
    
    /* 功能部分 */
    .jscookie-about-section {
        margin-bottom: 24px;
        text-align: left;
        background: #ffffff;
        padding: 20px;
        border-radius: 12px;
        border: 1px solid rgba(0, 0, 0, 0.05);
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
    }
    
    .jscookie-about-section h4 {
        font-size: 18px;
        font-weight: 600;
        color: #2d3748;
        margin: 0 0 16px 0;
        padding-bottom: 8px;
        border-bottom: 2px solid #e2e8f0;
        position: relative;
    }
    
    .jscookie-about-section h4::before {
        content: '';
        position: absolute;
        bottom: -2px;
        left: 0;
        width: 40px;
        height: 2px;
        background: linear-gradient(to right, #4f7dff, #6a8fff);
        border-radius: 1px;
    }
    
    .jscookie-about-section ul {
        list-style: none;
        padding: 0;
        margin: 0;
    }
    
    .jscookie-about-section li {
        padding: 8px 0;
        color: #4a5568;
        line-height: 1.5;
        position: relative;
        padding-left: 24px;
    }
    
    .jscookie-about-section li::before {
        content: '✓';
        position: absolute;
        left: 0;
        top: 8px;
        color: #4f7dff;
        font-weight: 600;
        font-size: 14px;
    }
    
    .jscookie-about-section p {
        color: #4a5568;
        line-height: 1.6;
        margin: 0;
    }
    
    /* 作者信息 */
    .jscookie-author-info {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        margin-top: 32px;
        padding: 16px;
        background: #f8fafc;
        border-radius: 12px;
        border: 1px solid rgba(0, 0, 0, 0.05);
    }
    
    .jscookie-author-info a {
        color: #4f7dff;
        text-decoration: none;
        font-weight: 500;
        transition: color 0.2s ease;
    }
    
    .jscookie-author-info a:hover {
        color: #3b6af8;
        text-decoration: underline;
    }
    
    /* 版权信息 */
    .jscookie-copyright {
        text-align: center;
        color: #718096;
        font-size: 13px;
        margin-top: 24px;
        padding-top: 16px;
        border-top: 1px solid rgba(0, 0, 0, 0.05);
    }
`;


/***/ })
/******/ 	]);
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry need to be wrapped in an IIFE because it need to be isolated against other modules in the chunk.
(() => {
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _cookie_monitor__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(1);
/* harmony import */ var _ui__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(21);


// 初始化Cookie监控器
(0,_cookie_monitor__WEBPACK_IMPORTED_MODULE_0__.initCookieMonitor)();
// 初始化UI界面
(0,_ui__WEBPACK_IMPORTED_MODULE_1__.initUI)();

})();

/******/ })()
;