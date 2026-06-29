import {  View, ActivityIndicator} from "react-native";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import * as SecureStore from 'expo-secure-store';


const Loading = () => {

    const router = useRouter();

    useEffect(() => {
        const checkExistence = async () => {
            try{
                let falseAccess = false;
                const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                if(userAccessToken){
                    const res = await fetch("http://192.168.100.10:5432/user/validateAccessToken", {
                        headers: {
                            'Authorization': `Bearer ${userAccessToken}`
                        }
                    });
                    if(!res.ok){
                        falseAccess = true;
                    } else {
                        const user = await res.json();
                        await SecureStore.setItemAsync("user_refresh_token", user.refreshToken);
                        await SecureStore.setItemAsync("user_access_token", user.accessToken);
                        router.replace("/(app)/");
                    }

                } else {
                    falseAccess = true;
                }

                if(falseAccess){
                    const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
                    if(userRefreshToken){
                        const res = await fetch("http://192.168.100.10:5432/user/validateRefreshToken", {
                            headers: {
                                'Authorization': `Bearer ${userRefreshToken}`
                            }
                        });
                        if(!res.ok){
                            router.replace("/(auth)/Login");
                        } else {
                            const user = await res.json();
                            await SecureStore.setItemAsync("user_refresh_token", user.refreshToken);
                            await SecureStore.setItemAsync("user_access_token", user.accessToken);
                            router.replace("/(app)/");
                        }
                    } else {
                        router.replace("/(auth)/Login");
                    }
                }
            } catch(e) {
                router.replace("/(auth)/Login");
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