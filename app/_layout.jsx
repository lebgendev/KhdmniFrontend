import { Slot, Stack } from "expo-router";



let layout = () => {

    return(
        <>
            <Stack screenOptions={{headerShown: false}}/>
            <Slot/>
        </>
    )
}







export default layout