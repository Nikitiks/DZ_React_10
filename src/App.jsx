import FormSend from "./components/FormSend"
import {WeatherForm, queryClient } from "./components/WeatherForm"
import {QueryClientProvider} from "@tanstack/react-query"

function App() {
  

  return (
    // <QueryClientProvider client={queryClient}>
    //   <WeatherForm/>
    // </QueryClientProvider>
    <FormSend/>
  )
}

export default App
