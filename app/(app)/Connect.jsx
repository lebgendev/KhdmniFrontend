import { StyleSheet, View, Text, Dimensions, FlatList, Pressable, Image, ScrollView} from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { useState, useEffect, useMemo } from "react";
import * as SecureStore from "expo-secure-store"
import Animated, { useSharedValue, withTiming, useAnimatedStyle, runOnJS } from "react-native-reanimated";
import { Gesture, Directions, GestureHandlerRootView, useFlingGesture, GestureDetector } from 'react-native-gesture-handler';
import Error from "../Error";
import { BASE_URL } from "../../src/config/BASE_URL";

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;
const defaultPFP = "https://t3.ftcdn.net/jpg/00/64/67/80/360_F_64678017_zUpiZFjj04cnLri7oADnyMH0XBYyQghG.jpg";


const Connect = () => {

    const checkPhotoExists = async (link) => {
        try {
            const res = await fetch(link, {method: "HEAD"});
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    let [errorMessage, setErrorMessage] = useState({message: ""});
    let [imageURL, setImageURL] = useState(defaultPFP);

    let [embedless, setEmbedless] = useState(false);
    let [bioless, setBioless] = useState(false);


    let [jobs, setJobs] = useState([]);

    const router = useRouter();

    const position = useSharedValue(0);
    const opacity = useSharedValue(0);
    const rotate = useSharedValue(0);

    useEffect(() => {
            let isMounted = true;
            const checkExistence = async () => {
                try{
                    const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                    console.log("---------------", userAccessToken);
                    if(userAccessToken){
                        const res = await fetch(`${BASE_URL}/jobRecommendations`, {
                            method: "GET",
                            headers: {
                                'Authorization': `Bearer ${userAccessToken}`
                            }
                        });
                        console.log(res);
                        if(res.ok) {
                            const recommendations = await res.json();
                            await SecureStore.setItemAsync("user_access_token", recommendations.accessToken);
                            setJobs([...jobs, ...recommendations.data]);
                            return;
                        }  else {
                            const r = await res.text();
                            if(r === "Embedding doesn't exist"){
                                setEmbedless(true);
                                return;
                            }
                            if(r === "The information necessary doesn't exist"){
                                setBioless(true);
                                return;
                            }
                        }
    
                    } else {
                        console.log("invalid token access");
                    }

                    console.log("access token null");
    
                    const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
                    if(userRefreshToken){
                        const res = await fetch(`${BASE_URL}/jobRecommendations`, {
                            method: "GET",
                            headers: {
                                'Authorization': `Bearer ${userRefreshToken}`
                            }
                        });
                        if(res.ok) {
                            const recommendations = await res.json();
                            await SecureStore.setItemAsync("user_access_token", recommendations.accessToken);
                            setJobs([...jobs, ...recommendations.data]);
                            return;
                        } else {
                            const r = await res.text()
                            setErrorMessage({message: r});
                            console.log(r);
                            if(r === "Embedding doesn't exist"){
                                setEmbedless(true);
                                return;
                            }
                            if(r === "The information necessary doesn't exist"){
                                setBioless(true);
                                return;
                            }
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

        const handleJobRemoval = () => {
            setJobs((prevJobs) => prevJobs.slice(0, -1));
        };

        useEffect( () => {
            const r = async () => {
                position.value = 0;
                opacity.value = withTiming(1, { duration: 500 });
                rotate.value = 0;
                if(jobs.length !== 0){
                    if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${jobs.at(-1).poster_uid}-profile-picture.png`)){
                                setImageURL(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${jobs.at(-1).poster_uid}-profile-picture.png`);
                            } else if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${jobs.at(-1).poster_uid}-profile-picture.jpg`)){
                                setImageURL(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${jobs.at(-1).poster_uid}-profile-picture.jpg`);
                            }else if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${jobs.at(-1).poster_uid}-profile-picture.jpeg`)){
                                setImageURL(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${jobs.at(-1).poster_uid}-profile-picture.jpeg`);
                            } else {
                                setImageURL(defaultPFP);
                            }
                }
            }

            r();
            
        } , [jobs])


        const flingRight = Gesture.Fling()
            .direction(Directions.RIGHT)
            .onStart(() => {
                position.value = withTiming(position.value + 200, { duration: 100 });
                rotate.value = withTiming(15, {duration: 500});
                opacity.value = withTiming(0, { duration: 500 }, (finished) => {
                    if(finished) runOnJS(handleJobRemoval)();
                });
                
            });

        const flingLeft = Gesture.Fling()
            .direction(Directions.LEFT)
            .onStart(() => {
                position.value = withTiming(position.value - 200, { duration: 100 });
                rotate.value = withTiming(-15, {duration: 500});
                opacity.value = withTiming(0, { duration: 500 }, (finished) => {
                    if(finished) runOnJS(handleJobRemoval)();
                });
            });

        const combinedGesture = useMemo(
            () => Gesture.Race(flingRight, flingLeft),
            [flingRight, flingLeft]
        );

        const animatedStyle = useAnimatedStyle(() => ({
            transform: [{ translateX: position.value }, {rotateZ: `${rotate.value}deg`}],
            opacity: opacity.value
        }));
    

    

    return(
        <SafeAreaProvider>
            {!embedless && !bioless && <GestureHandlerRootView style={styles.container}>
                <SafeAreaView style={styles.container}>
                    <Error error={errorMessage}/>
                    <GestureDetector gesture={combinedGesture}>
                        <View>
                        {jobs.length === 0 && <View style={{width: windowWidth, height: windowHeight, justifyContent: "center", alignItems: "center"}}>
                                    <Text style={[styles.defaultText, {fontSize: 30, fontWeight: "bold", width: "100%", textAlign: "center", textAlignVertical: "center"}]}>You've reached your daily limit.</Text>
                                </View>}
                        {jobs.length !== 0 && <View style={styles.container}>
                            <Animated.View job={jobs.at(-1)} style={[styles.box, animatedStyle]}>

                                <View style={{width: "100%", height: "100%"}}>
                                    <View style={{height: "30%", width: "100%", borderBottomColor: "#000", borderBottomWidth: 1,
                                        flexDirection: "row", alignItems: "center", padding: 10
                                    }}>
                                        <Image style={{width: windowWidth*0.2, borderRadius: windowWidth*0.1, aspectRatio: 1}} source={{uri : imageURL}}/>
                                        <Text style={[styles.defaultText, {width: "60%", textAlign: "left",
                                            fontSize: 25, paddingLeft: 20, fontWeight: "bold"
                                        }]}>{jobs.at(-1).title.slice(0, 10) + (jobs.at(-1).title.length > 10 ? "..." : "")}</Text>

                                    </View>
                                    <ScrollView style={{flex: 1}} contentContainerStyle={{padding: 10}}>
                                        <Text>
                                            {jobs.at(-1).description}
                                        </Text>
                                    </ScrollView>
                                </View>

                            </Animated.View>
                            <View style={[styles.shadowBox, { transform: [{ translateX: -60 }, { translateY: 15 }, { rotate: '-20deg' }] }]} />
                            <View style={[styles.shadowBox, { transform: [{ translateX: -30 }, { translateY: 4 },  { rotate: '-10deg' }] }]} />
                            <View style={[styles.shadowBox, { transform: [{ translateX: 0 },   { translateY: 0 },  { rotate: '0deg' }] }]} />
                            <View style={[styles.shadowBox, { transform: [{ translateX: 30 },  { translateY: 4 },  { rotate: '10deg' }] }]} />
                            <View style={[styles.shadowBox, { transform: [{ translateX: 60 },  { translateY: 15 }, { rotate: '20deg' }] }]} />
                        </View>}
                        </View>
                    </GestureDetector>
                </SafeAreaView>
            </GestureHandlerRootView>}
            {embedless && <SafeAreaView style={[styles.container, {justifyContent: "center", alignItems: "center"}]}>
                    <Text style={{fontSize: 30, textAlign: "center", fontWeight: "bold"}}>Your account lacks an embedding.</Text>
                    <Text style={{fontSize: 15, textAlign: "center", width: "80%"}}>Please, write a bio and upload your resume to use this feature.</Text>
                </SafeAreaView>}
            {bioless && <SafeAreaView style={[styles.container, {justifyContent: "center", alignItems: "center"}]}>
                    <Text style={{fontSize: 30, textAlign: "center", fontWeight: "bold"}}>Your account lacks a bio.</Text>
                    <Text style={{fontSize: 15, textAlign: "center", width: "80%"}}>Please, write a bio and upload your resume to use this feature.</Text>
                </SafeAreaView>}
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
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },
    box: {
        width: windowWidth*0.75,
        height: windowHeight*0.5,
        borderRadius: 15,





        borderWidth: 1,
        borderColor: "#000",
        backgroundColor: "#fff",
        zIndex: 5
    },
    shadowBox: {
        width: windowWidth*0.3,
        aspectRatio: 0.5,
        borderRadius: 25,
        backgroundColor: "#363636",
        borderWidth: 1,
        borderColor: "#000",
        position: "absolute"
    }

});


export default Connect