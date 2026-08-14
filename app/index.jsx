import {  View, ActivityIndicator} from "react-native";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from "../src/config/BASE_URL";


const Loading = () => {

    const router = useRouter();

    console.log("in index right now");

    useEffect(() => {
            let isMounted = true;
            const checkExistence = async () => {
                try{
                    const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                    if(userAccessToken){
                        const res = await fetch(`${BASE_URL}/user/validateToken`, {
                            headers: {
                                'Authorization': `Bearer ${userAccessToken}`
                            }
                        });
                        if(res.ok) {
                            const user = await res.json();
                            await SecureStore.setItemAsync("user_refresh_token", user.refreshToken);
                            await SecureStore.setItemAsync("user_access_token", user.accessToken);
                            if(isMounted) router.replace("/(app)/");
                            return;
                        }
    
                    }
    
                    const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
                    if(userRefreshToken){
                        const res = await fetch(`${BASE_URL}/user/validateToken`, {
                            headers: {
                                'Authorization': `Bearer ${userRefreshToken}`
                            }
                        });
                        if(res.ok) {
                            const user = await res.json();
                            await SecureStore.setItemAsync("user_refresh_token", user.refreshToken);
                            await SecureStore.setItemAsync("user_access_token", user.accessToken);
                            if(isMounted) router.replace("/(app)/");
                            return;
                        }
                    } 

                    await Promise.all([
                        SecureStore.deleteItemAsync("user_access_token"),
                        SecureStore.deleteItemAsync("user_refresh_token")
                    ]);
                    if(isMounted) router.replace("/(auth)/Welcome");
                    
                } catch(e) {
                    if(isMounted) router.replace("/(auth)/Welcome");
                }    
                
            }
    
            checkExistence();

            return () => {
                isMounted = false;
            };
            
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