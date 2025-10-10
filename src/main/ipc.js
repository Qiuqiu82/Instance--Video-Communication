import { BrowserWindow, ipcMain } from 'electron'
import { getWindow } from './windowProxy'
import { initWs } from './wsClient'

const onLoginOrRegister = () => {
  ipcMain.handle('LoginOrRegister', (e, isLogin) => {
    const login_width = 375
    const login_height = 365
    const register_height = 485
    const mainWindow = getWindow('main')
    mainWindow.setResizable(true)
    //mainWindow.setMinimumSize(login_width, login_height)
    if (isLogin) {
      mainWindow.setSize(login_width, login_height)
    } else {
      mainWindow.setSize(login_width, register_height)
    }
    //mainWindow.setResizable(false)
  })
}

const onWinTitleOp = () => {
  ipcMain.on('WinTitleOp', (e, { action, data }) => {
    const webContents = e.sender
    const win = BrowserWindow.fromWebContents(webContents)
    switch (action) {
      case 'close':
        if (data.closeType == 0) {
          win.forceClose = data.forceClose
          win.close()
        } else {
          win.setSkipTaskbar(true)
          win.hide()
        }
        break
      case 'minimize':
        win.minimize()
        break
      case 'maximize':
        win.maximize()
        break
      case 'unmaximize':
        win.unmaximize()
        break
    }
    // mainWindow.setResizable(false);
  })
}

const onLoginSuccess = () => {
  ipcMain.handle('loginSuccess',(e,{userInfo,wsUrl})=>{
    const mainWindow = getWindow("main");
    mainWindow.setResizable(true);
    mainWindow.setMinimumSize(720,480);
    mainWindow.setSize(720,480);
    mainWindow.setResizable(false);
    initWs(wsUrl+userInfo.token);
  })
}

export{
    onLoginOrRegister,
    onWinTitleOp,
    onLoginSuccess
}