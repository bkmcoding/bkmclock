import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './styles.css'
import Model from './Model.jsx'
import View from './view.jsx'
import Control from './Control.jsx'

const model = new Model()
const control = new Control(model)
const view = <View control={control} />

createRoot(document.getElementById('root')).render(
  <StrictMode>{view}</StrictMode>,
)
