import './App.css'
import { Navbar } from './components/navbar'
import { Wallet } from './pages/Wallet'

function App() {

  return (
    <div className='max-h-screen min-h-full w-full'>
      <div className='h-full max-w-5xl mx-auto'>
        <Navbar/>
        <Wallet/>
      </div>
    </div>
  )
}

export default App
