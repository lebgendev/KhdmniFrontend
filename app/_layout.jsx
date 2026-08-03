import { Stack } from "expo-router";
import { GlobalProvider } from "./GlobalContext";


let layout = () => {

    return(
        <GlobalProvider>
            <Stack screenOptions={{headerShown: false}}/>
        </GlobalProvider>
    )
}







export default layout