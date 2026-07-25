import { StyleSheet, View, Text, Dimensions, FlatList, Pressable} from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { useState, useEffect, useMemo } from "react";
import * as SecureStore from "expo-secure-store"
import Animated, { useSharedValue, withTiming, useAnimatedStyle } from "react-native-reanimated";
import { Gesture, Directions, GestureHandlerRootView, useFlingGesture, GestureDetector } from 'react-native-gesture-handler';
import Error from "../Error";

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const Connect = () => {

    let [errorMessage, setErrorMessage] = useState({message: ""});


    let [jobs, setJobs] = useState([]);

    const router = useRouter();


    useEffect(() => {
            let isMounted = true;
            const checkExistence = async () => {
                try{
                    const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                    if(userAccessToken){
                        const res = await fetch("http://192.168.100.10:5432/jobRecommendations", {
                            method: "GET",
                            headers: {
                                'Authorization': `Bearer ${userAccessToken}`
                            }
                        });
                        if(res.ok) {
                            const recommendations = await res.json();
                            console.log(user, " ---------- ");
                            await SecureStore.setItemAsync("user_access_token", user.accessToken);
                            setJobs([...jobs, ...recommendations.data]);
                            return;
                        }  else {
                            setErrorMessage({message: await res.text()});
                        }
    
                    } else {
                        console.log("invalid token access");
                    }

                    console.log("access token null");
    
                    const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
                    if(userRefreshToken){
                        const res = await fetch("http://192.168.100.10:5432/jobRecommendations", {
                            method: "GET",
                            headers: {
                                'Authorization': `Bearer ${userRefreshToken}`
                            }
                        });
                        if(res.ok) {
                            const recommendations = await res.json();
                            await SecureStore.setItemAsync("user_access_token", user.accessToken);
                            setJobs([...jobs, ...recommendations.data]);
                            return;
                        } else {
                            setErrorMessage({message: await res.text()});
                        }
                    } 

                    await Promise.all([
                        SecureStore.deleteItemAsync("user_access_token"),
                        SecureStore.deleteItemAsync("user_refresh_token")
                    ]);
                    if(isMounted) router.replace("/(auth)/Login");
                    
                } catch(e) {
                    console.log(e);
                    if(isMounted) router.replace("/(auth)/Login");
                }    
                
            }
    
            checkExistence();

            return () => {
                isMounted = false;
            };
            
        }, []);

        const position = useSharedValue(0);

        const flingRight = useFlingGesture({
            direction: Directions.RIGHT,
            onActivate: () => {
            position.value = withTiming(position.value + 10, { duration: 100 });
            },
        });

        const flingLeft = useFlingGesture({
            direction: Directions.RIGHT,
            onActivate: () => {
            position.value = withTiming(position.value - 10, { duration: 100 });
            },
        });

        const combinedGesture = useMemo(
            () => Gesture.Race(flingRight, flingLeft),
            [flingRight, flingLeft]
        );

        const animatedStyle = useAnimatedStyle(() => ({
            transform: [{ translateX: position.value }],
        }));
    

    

    return(
        <SafeAreaProvider>
            <GestureHandlerRootView style={styles.container}>
                <SafeAreaView style={styles.container}>
                    <Error error={errorMessage}/>
                    <GestureDetector gesture={combinedGesture}>
                        <Animated.View style={[styles.box, animatedStyle]} />
                    </GestureDetector>
                </SafeAreaView>
            </GestureHandlerRootView>
        </SafeAreaProvider>
    );
}



const styles = StyleSheet.create({
    defaultText: {
        fontFamily: "Satoshi-Variable",
        fontSize: 17,
        color: "#000000"
    },
    container: {
        backgroundColor: "#ffffff",
        flex: 1
    },
    box: {
        width: windowWidth*0.5,
        aspectRatio: 1
    }

});


export default Connect