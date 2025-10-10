import moment from "moment";
import LunarCalendar from "lunar-calendar";
import { Api } from "./Api";

// moment.js 中文本地化配置
moment.locale('zh-cn', {
    months: '一月_二月_三月_四月_五月_六月_七月_八月_九月_十月_十一月_十二月'.split('_'),
    monthsShort: '1月_2月_3月_4月_5月_6月_7月_8月_9月_10月_11月_12月'.split('_'),
    weekdays: '星期日_星期一_星期二_星期三_星期四_星期五_星期六'.split('_'),
    longDateFormat: {
        LT: 'HH:mm',
        LTS: 'HH:mm:ss',
        L: 'YYYY-MM-DD',
        LL: 'YYYY年MM月DD日',
        LLL: 'YYYY年MM月DD日Ah点mm分',
        LLLL: 'YYYY年MM月DD日ddddAh点mm分',
        l: 'YYYY-M-D',
        ll: 'YYYY年M月D日',
        lll: 'YYYY年M月D日 HH:mm',
        llll: 'YYYY年M月D日dddd HH:mm'
    }
});

// 检查字符串是否为空
const isEmpty = (str) => {
    if (str === null || str === "" || str === undefined) {
        return true;
    }
    return false;
}

// 格式化日期显示
const formatDate = (timestamp) => {
    const timestampTime = moment(timestamp);
    const days = moment().format("YYYYMMDD") - timestampTime.format("YYYYMMDD");
    if (days === 0) {
        return timestampTime.format("HH:mm");
    } else if (days === 1) {
        return "昨天";
    } else if (days > 1 && days < 7) {
        // 大于1天小于7天显示星期几
        return timestampTime.format("dddd");
    } else {
        // 显示年月日
        return timestampTime.format("YYYY-MM-DD");
    }
}

// 根据模式格式化日期
const formatDate2 = (timestamp, pattern) => {
    const timestampTime = moment(timestamp);
    return timestampTime.format(pattern);
}

// 获取中国日期和农历
const getChinaDateDay = () => {
    const today = moment();
    const weekday = ['日','一','二','三','四','五','六'][today.day()]; // 计算周几(中文)
    const lunar = LunarCalendar.solarToLunar(today.year(), today.month() + 1, today.date()); // 注意月份需+1,因moment月份从0开始
    const isLeap = lunar.isLeap ? '闰' : ''; // 处理闰月显示
    const lunarDate = `${isLeap}${lunar.lunarMonthName}${lunar.lunarDayName}`;
    return `星期${weekday} 农历${lunarDate}`;
}

// 获取星期和日期
const getWeekAndDate = (timestamp) => {
    const today = moment(new Date(timestamp));
    const weekday = ['日','一','二','三','四','五','六'][today.day()];
    return `星期${weekday} ${today.format("M月DO日")}`;
}

// 文件大小格式化
const size2Str = (limit) => {
    let size = "";
    if (limit < 0.1 * 1024) { // 小于0.1KB，则转化成B
        size = limit.toFixed(2) + "B";
    } else if (limit < 1024) { // 小于1KB，则转化成KB
        size = (limit / 1024).toFixed(2) + "KB";
    } else if (limit < 1024 * 1024) { // 小于1MB，则转化成MB
        size = (limit / (1024 * 1024)).toFixed(2) + "MB";
    } else { // 其他转化成GB
        size = (limit / (1024 * 1024 * 1024)).toFixed(2) + "GB";
    }
    let sizeStr = size + "";
    let index = sizeStr.indexOf(".");
    let dou = sizeStr.substring(index + 1, index + 3);
    if (dou == "00") {
        return sizeStr.substring(0, index) + sizeStr.substring(index + 3, index + 5);
    }
    return size;
}

// 秒数转换为时分秒
const convertSecondsToHMS = (seconds, showHours = false) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    const hourStr = showHours ? "00:" : "";
    return hours === 0 ? `${hourStr}${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}` : `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// 时间增加分钟
const timeAddMin = (timestamp, addMin) => {
    return moment(timestamp).add(addMin, 'minutes').format("HH:mm");
}

// 获取文件名（去除扩展名）
const getFileName = (fileName) => {
    if (!fileName) {
        return fileName;
    }
    return fileName.lastIndexOf(".") == -1 ? fileName : fileName.substring(0, fileName.lastIndexOf("."));
}

// 获取本地资源路径
const getLocalResource = (resource) => {
    resource = `../assets/${resource}`;
    return new URL(resource, import.meta.url).href;
}

// 获取Token
const getToken = () => {
    let userInfoJson = localStorage.getItem('userInfo');
    const token = userInfoJson ? JSON.parse(userInfoJson).token : "";
    return token;
}

// 获取资源路径
const getResroucePath = ({ messageId, thumbnail = false, fileType, sendTime }) => {
    return `${import.meta.env.PROD ? import.meta.env.VITE_DOMAIN : ''}${Api.getResource}?messageId=${messageId}&fileType=${fileType}&thumbnail=${thumbnail}&sendTime=${sendTime}`;
}

// 获取头像路径
const getAvatarPath = (userId, forceUpdate = false) => {
    return `${import.meta.env.PROD ? import.meta.env.VITE_DOMAIN : ''}${Api.getAvatar}?userId=${userId}&token=${getToken()}&forceUpdate=${forceUpdate}`;
}

// 格式化会议号
const formatMeetingNo = (meetingNo) => {
    return `${meetingNo.substring(0, 3)} ${meetingNo.substring(3, 6)} ${meetingNo.substring(6, 10)}`;
}

// 获取性别图标
const getSexIcon = (sex) => {
    if (sex === 0) {
        return 'icon-woman';
    } else if (sex === 1) {
        return 'icon-man';
    } else {
        return 'icon-user-nick';
    }
}

export default {
    isEmpty,
    formatDate,
    formatDate2,
    getChinaDateDay,
    size2Str,
    convertSecondsToHMS,
    getFileName,
    getLocalResource,
    getResroucePath,
    getWeekAndDate,
    formatMeetingNo,
    getAvatarPath,
    timeAddMin,
    getSexIcon
}