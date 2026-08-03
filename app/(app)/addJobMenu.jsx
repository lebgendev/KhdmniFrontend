

import { Dimensions, View, Text, StyleSheet, TextInput, ScrollView, Pressable, Image } from "react-native"
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store"
import x from "../../assets/icons/x.png"

import Animated, { useSharedValue, useAnimatedStyle,
    withTiming, withDelay, withSequence, cancelAnimation,
    runOnJS
 } from "react-native-reanimated";
import { BASE_URL } from "../../src/config/BASE_URL";


 const windowWidth = Dimensions.get('window').width;
 const windowHeight = Dimensions.get('window').height;


const AddJobMenu = (props) => {

    const height = useSharedValue(0);

    const router = useRouter();

    let [loading, setLoading] = useState(false);

    let [title, setTitle] = useState("");
    let [desc, setDesc] = useState("");

    useEffect(() => {

        cancelAnimation(height);

        height.value = withTiming(windowHeight*0.8, { duration: 500 });

    }, []);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            height: height.value
        };
    });


    const add = async () => {
        setLoading(true);
        if(title.length === 0 || desc.length === 0){
            props.setErrorMessage({ message: "Every box should be filled!"});
            setLoading(false);
            return;
        }

        if(!title.length > 50 || desc.length > 1000){
            props.setErrorMessage({message: "Input mustn't exceed max length!"});
            setLoading(false);
            return;
        }

        try{
            const accessToken = await SecureStore.getItemAsync("user_access_token");
            if(accessToken){
                const res = await fetch(`${BASE_URL}/addJob`, {
                    method: "POST",
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({title: title, description: desc})
                });
                if(res.ok){
                    const t = await res.json();
                    props.setJobs(t);
                    console.log(t);
                    setLoading(false);
                    leave();
                    return;
                }
            }

            const refreshToken = await SecureStore.getItemAsync("user_refresh_token");
            if(refreshToken){
                const res = await fetch(`${BASE_URL}/addJob`, {
                    method: "POST",
                    headers: {
                        'Authorization': `Bearer ${refreshToken}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({title: title, description: desc})
                });
                if(res.ok){
                    const t = await res.json();
                    props.setJobs(t);
                    leave();
                    setLoading(false);
                    return;
                } else {
                    const r = await res.text();
                    props.setErrorMessage({message: r});
                    setLoading(false);
                }
            }

            await Promise.all([
                SecureStore.deleteItemAsync("user_access_token"),
                SecureStore.deleteItemAsync("user_refresh_token")
            ]);
            setLoading(false);
            leave();
        } catch (e) {
            console.log(e);

        }
    }

    const leave = () => {
        height.value = withTiming(0, { duration: 500 }, (finished) => {
            if (finished && props.cancel){
                runOnJS(props.cancel)();
            }
        });
    }



    return (
        <Animated.View style={[styles.container, animatedStyle]}>
            <Pressable style={{position: "absolute", zIndex: 5, top: 20, right: 30}}
            onPress={() => leave()}>
                <Image source={x} style={{height: 25, width: 25}}/>
            </Pressable>
            <ScrollView style={{flex: 1}} contentContainerStyle={styles.inner}>
                
                <Text style={[styles.defaultText, styles.titleText]}>Title</Text>
                <TextInput value={title} onChangeText={setTitle} style={styles.input} maxLength={50} placeholder="e.g. Senior Software Engineer"
                placeholderTextColor="#dadada"/>
                <Text style={[styles.defaultText, styles.titleText]}>Description</Text>
                <TextInput value={desc} onChangeText={setDesc} multiline maxLength={1000} placeholder="e.g. requirements, challenges, general details..."
                placeholderTextColor="#dadada" style={[styles.input, {height:"auto", minHeight: windowHeight*0.2, textAlignVertical: "top"}]}/>

                {!loading && <Pressable onPress={add} style={styles.btn}>
                    <Text style={{fontSize: 22, fontWeight: "bold"}}>Submit</Text>
                </Pressable>}
                {loading && <Pressable style={styles.btn}>
                    <Text style={{fontSize: 22, fontWeight: "bold"}}>Loading</Text>
                </Pressable>}
            </ScrollView>
        </Animated.View>
        
    )
}



const styles = StyleSheet.create({
    defaultText: {
        fontFamily: "Satoshi-Variable",
        fontSize: 17,
        color: "#000000"
    },
    titleText: {
        marginTop: 35,
        marginBottom: 10,
        fontSize: 20, fontWeight: "bold", textAlign: "left", width: windowWidth*0.8
    },
    container: {
        backgroundColor: "#ffffff",
        width: windowWidth,
        borderWidth: 1,
        borderColor: "#000000",
        zIndex: 1000
    }, 
    inner: {
        padding: 50,
        minHeight: windowHeight*1,
        alignItems: "center"
    },
    input: {
        borderWidth: 1,
        borderColor: "#00000",
        borderRadius: 10,
        height: windowHeight*0.075,
        padding: 10,
        width: "100%"
    },
    btn: {
        margin: 30,
        borderColor: "#000000",
        borderWidth: 1,
        padding: 10,
        borderRadius: 10,
        marginBottom: 120
    }
});


export default AddJobMenu