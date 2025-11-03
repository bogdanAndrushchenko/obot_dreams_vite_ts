import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'

import CreateTaskForm from "./components/CreateTaskForm/CreateTaskForm.tsx";
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <h2>Create new task</h2>
    <CreateTaskForm/>
  </StrictMode>,
)
