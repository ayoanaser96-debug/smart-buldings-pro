import { createElement as h } from 'react'

// Super minimal React component without JSX
function App() {
  return h('div', 
    { 
      style: { 
        padding: '20px', 
        background: '#e6f3ff', 
        minHeight: '100vh',
        fontFamily: 'Arial, sans-serif'
      } 
    },
    h('h1', 
      { 
        style: { 
          color: '#1e40af', 
          fontSize: '2.5rem', 
          marginBottom: '1rem' 
        } 
      }, 
      '🚀 REACT IS WORKING!'
    ),
    h('p', 
      { 
        style: { 
          fontSize: '1.5rem', 
          color: '#059669',
          fontWeight: 'bold' 
        } 
      }, 
      'If you can see this, React has successfully mounted!'
    ),
    h('div',
      {
        style: {
          background: 'white',
          padding: '20px',
          marginTop: '20px',
          borderRadius: '10px',
          boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
        }
      },
      h('p', null, '✅ JavaScript is executing'),
      h('p', null, '✅ React is rendering'),
      h('p', null, '✅ No JSX issues'),
      h('p', null, '✅ Server is responding')
    )
  )
}

export default App
