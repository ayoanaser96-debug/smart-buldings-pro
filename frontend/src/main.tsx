// Test if ANY JavaScript executes at all
console.log('🧪 JavaScript is executing!')

const rootElement = document.getElementById('root')

if (!rootElement) {
  console.error('❌ Root element not found!')
  throw new Error('Root element not found')
}

console.log('✅ Root element found:', rootElement)

// Set content directly with vanilla JavaScript
rootElement.innerHTML = `
  <div style="padding: 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; color: white; font-family: Arial, sans-serif;">
    <h1 style="font-size: 3rem; margin-bottom: 20px;">🚀 JAVASCRIPT IS WORKING!</h1>
    <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 10px; backdrop-filter: blur(10px);">
      <h2 style="color: #90EE90;">✅ Success Indicators:</h2>
      <ul style="font-size: 1.2rem; line-height: 1.8;">
        <li>✅ HTML: Loading correctly</li>
        <li>✅ JavaScript: Executing successfully</li>
        <li>✅ DOM: Root element found and accessed</li>
        <li>✅ Vite: Development server working</li>
      </ul>
      <div style="margin-top: 20px; padding: 15px; background: rgba(255,255,255,0.2); border-radius: 8px;">
        <strong>🎯 Next Step:</strong> This confirms the basic setup works. We can now debug React mounting issues.
      </div>
    </div>
  </div>
`

console.log('✅ Content set successfully!')

// Test a simple interaction
setTimeout(() => {
  rootElement.style.cursor = 'pointer'
  rootElement.onclick = () => {
    alert('🎉 JavaScript interaction works!')
  }
  console.log('✅ Event listener added!')
}, 1000)
