import {  View, ActivityIndicator} from "react-native";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import * as SecureStore from 'expo-secure-store';


const Loading = () => {

    const [token, setToken] = useState(null);

    const router = useRouter();

    useEffect(() => {
        const checkExistence = async () => {
            try{
                const existence = await SecureStore.getItemAsync("user_access_token");
                
                try{
                    const tamper = await fetch("http://localhost:5000/user/validateToken", {
                        headers: {
                            'Authorization': `Bearer ${existence}`
                        }
                    });
                    if(tamper.ok){
                        setToken(existence);
                        router.replace("/(app)/Home");
                    } else {
                        router.replace("/(auth)/Login");
                    }
                } catch(e) {
                    console.log("Token has been tampered with", e);
                }
            } catch(e) {
                console.log("Access Token Failed", e);
            } 
        }

        checkExistence();
        
    }, []);


    return(
      <>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#7b7b7b" />
      </View>
      </>
    );
}




export default Loading