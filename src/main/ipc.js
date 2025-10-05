import { BrowserWindow, ipcMain } from 'electron'
import { getWindow } from './windowProxy'

const onLoginOrRegister = () => {
  ipcMain.handle('LoginOrRegister', (e, isLogin) => {
    const login_width = 375
    const login_height = 365
    const register_height = 485
    const mainWindow = getWindow('main')
    mainWindow.setResizable(true)
   // mainWindow.setMinimumSize(login_width, login_height)
    if (isLogin) {
      mainWindow.setSize(login_width, login_height)
    } else {
      mainWindow.setSize(login_width, register_height)
    }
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

export{
    onLoginOrRegister,
    onWinTitleOp
}