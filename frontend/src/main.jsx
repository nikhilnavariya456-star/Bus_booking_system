import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

console.log('🚀 main.jsx: Starting application initialization')

const rootElement = document.getElementById('root')

if (!rootElement) {
  console.error('❌ main.jsx: Root element with id="root" not found in HTML!')
  document.body.innerHTML = '<h1 style="color:red; padding:20px;">ERROR: Root element not found!</h1>'
} else {
  console.log('✅ main.jsx: Creating React root and Rendering App')
  const root = ReactDOM.createRoot(rootElement)
  
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
}
