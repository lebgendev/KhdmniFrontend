

import { View, Text, StyleSheet, Dimensions, Pressable, Image } from "react-native"
import { useEffect, useState } from "react";
import x from "../../assets/icons/xred.png"
import edit from "../../assets/icons/edit.png"

import Animated, { useSharedValue, useAnimatedStyle,
    withTiming, cancelAnimation, withDelay
 } from "react-native-reanimated";

 
const defaultPFP = "https://t3.ftcdn.net/jpg/00/64/67/80/360_F_64678017_zUpiZFjj04cnLri7oADnyMH0XBYyQghG.jpg";
const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const PostCard = (props) => {


    let [img, setImg] = useState(defaultPFP);

    const checkPhotoExists = async (link) => {
        try {
            const res = await fetch(link, {method: "HEAD"});
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    const getImgLink = async (uid) => {
        if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.png`)){
            setImg(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.png`);
        } else if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpg`)){
            setImg(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpg`);
        }else if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpeg`)){
            setImg(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpeg`);
        } 
    }

    const opacity = useSharedValue(0);

    useEffect(() => {

        if (!props.post) return;

        cancelAnimation(opacity);
        opacity.value = withDelay(props.index*200, withTiming(1, { duration: 500 }));

        const r = async () => {
            await getImgLink(props.post.poster_uid);
        }

        r();

    }, []);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            opacity: opacity.value,
        };
    });

    const getTime = (created_at) => {
        const past = new Date(created_at);
        const now = new Date();
        
        const diffInMs = now - past;
        
        const diffInSeconds = Math.floor(diffInMs / 1000);
        const diffInMinutes = Math.floor(diffInSeconds / 60);
        const diffInHours = Math.floor(diffInMinutes / 60);
        const diffInDays = Math.floor(diffInHours / 24);

        if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
        if (diffInHours < 24) return `${diffInHours}h ago`;
        return `${diffInDays}d ago`;
    }

    console.log(props.post);

    


    return (
        <Animated.View style={[styles.container, animatedStyle]}>

            <View style={{height: "20%", flexDirection: "row", width: windowWidth, justifyContent: "center", alignItems: "center"}}>
                <Image source={{uri: img}} style={{height: windowHeight*0.08, aspectRatio: 1, borderRadius: windowHeight*0.04}}/>
                <View style={{width: "70%", justifyContent: "right", alignItems: "center", flexDirection: "column"}}>
                    <Text style={{height: "45%", width: "95%"}}>{props.post.username}</Text>
                    <Text style={{height: "45%", width: "95%"}}>{getTime(props.post.created_at)}</Text>
                </View>
            </View>


            <View style={[styles.view, {justifyContent: "center", height: "20%"}]}>
                <Text style={[styles.defaultText, styles.title]}>{props.post.title}</Text>
            </View>
            <View style={[styles.view, {height: "60%"}]}>
                <Text style={[styles.defaultText, styles.desc]}>{props.post.description.slice(0, 100) + (props.post.description.length > 100 ? "..." : "")} </Text>
            </View>
        </Animated.View>
    )
}




const styles = StyleSheet.create({
    defaultText: {
        fontFamily: "Satoshi-Variable",
        fontSize: 17,
        color: "#000000"
    },
    container: {
        height: windowHeight*0.4,
        width: windowWidth*0.9,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#ffffff",
        borderColor: "#000000",
        borderStyle: "solid",
        borderWidth: 1,
        flexDirection: "column",
        borderRadius: 7,
        margin: 10,
        padding: 10
    },
    view: {
        width: "100%"
    },
    title: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#000000",
        textAlign: "left", 
        width: "100%" ,
        padding: 5,
        borderBottomColor: "#000000",
        borderBottomWidth: 1       
    },
    desc: {
        fontSize: 15,
        fontWeight: "normal",
        color: "#000000",
        width: "100%",
        padding: 5
    }
});


export default PostCard