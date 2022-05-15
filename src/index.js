import React from 'react'
import ReactDOM from 'react-dom'
import App from './App'

let comp = <App />

// if dev mode, wrap with strict mode
if (process.env.NODE_ENV === 'development') {
	comp = <React.StrictMode>{comp}</React.StrictMode>
}

ReactDOM.render(
	comp,
	document.getElementById('app')
);

