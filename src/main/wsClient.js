import WebSocket from 'ws';
import { getWindow,getWindowManage } from './windowProxy'
let ws = null;
const maxRetries = 5; // 最大重连次数
let retryCount = 0; // 当前重连次数

const retryInterval = 2000; // 重连间隔时间，单位为毫秒
const HEARTBEAT_INTERVAL = 5000; // 5s,心跳间隔时间，单位为毫秒
let heartBeatTimer = null; // 心跳定时器
let wsUrl = null;
let neetReconnect = null; // 是否需要重连

const initWs= (_wsUrl)=>{
    wsUrl = _wsUrl;
    neetReconnect = true;
    connectWs();
}

const wsCheck = ()=>{
    return process.env.VITE_WS_CHECK==='true';
}

const connectWs =()=>{
    if(ws&&(ws.readyState===WebSocket.OPEN||ws.readyState===WebSocket.CONNECTING)){
        console.log("已经连接或正在连接中");
    }
    console.log(`尝试连接....(重试次数:${retryCount}/${maxRetries}),连接地址:${wsUrl}`)
    ws =new WebSocket(wsUrl);
    ws.onopen=()=>{
        if((retryCount>0)&&wsCheck){
            const mainWindow = getWindow("main");
            mainWindow.webContents.send('reconnect',true);
        }
        retryCount=0;
        console.log("websocket连接成功");
        startHeartBeat();
    }

    ws.onmessage = (event)=>{
        const data = JSON.parse(event.data)
        console.log("收到ws消息:",data);
    }
    ws.onerror=()=>{
        ws.close();
    }
    ws.onclose=()=>{
        clearHeartbeatTimers();
        handleReconnect();
    }
}

const handleReconnect=()=>{
    if(!neetReconnect){
        return;
    }
    if(retryCount>=maxRetries){
        console.error("达到最大重连次数，停止重试");
        retryCount=0;
        if(wsCheck()){
            logout(false);
        }
        return;
    }
    retryCount+=1;
    const delay = retryInterval*Math.pow(1.5,retryCount-1);
    console.log(`连接断开,等待${delay/1000}秒后重试`);
    if(wsCheck()){
        const mainWindow = getWindow("main");
        mainWindow.webContents.send('reconnect',false);
    }
    setTimeout(()=>{
        connectWs();
    },delay);
}

const startHeartBeat=()=>{
    heartBeatTimer = setInterval(()=>{
        if(ws?.readyState===WebSocket.OPEN){
           ws.send("ping");
        }
    },HEARTBEAT_INTERVAL);
}

const clearHeartbeatTimers=()=>{
    clearInterval(heartBeatTimer);
    heartBeatTimer = null;
}

const logout=(closeWs = true)=>{
    const login_width = 375;
    const login_height = 365;
    const register_height = 485;
    const mainWindow = getWindow('main');
    mainWindow.setResizable(true);
    mainWindow.setMinimumSize(login_width, login_height);
    mainWindow.setSize(login_width, register_height);
    mainWindow.setResizable(false);
    if(closeWs){
        neetReconnect = false;
        ws.close();
    }
    const windows = getWindowManage();
    for(let winkey in windows){
        const win = windows[winkey];
        if(winkey!=='main'){
            win.close();
        }
    }
    mainWindow.webContents.send('logout');
}

const sendWsData=(data)=>{
    if(!ws){
        return;
    }
    ws.send(data);
}

export{
    initWs,
    logout,
    sendWsData,
}