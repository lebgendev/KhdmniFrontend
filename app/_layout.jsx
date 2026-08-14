import { Stack } from "expo-router";
import { GlobalProvider } from "./GlobalContext";
import { useFonts } from "expo-font";


let layout = () => {

    const [fontsLoaded] = useFonts({
        'Montserrat-Regular': require('../assets/fonts/Montserrat-Regular.ttf'),
        'Montserrat-Bold': require('../assets/fonts/Montserrat-Bold.ttf'),
        'Satoshi-Variable': require('../assets/fonts/Satoshi-Variable.ttf')
    });

    return(
        <GlobalProvider>
            <Stack screenOptions={{headerShown: false}}/>
        </GlobalProvider>
    )
}







export default layout