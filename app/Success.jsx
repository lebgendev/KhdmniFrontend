

import { View, Text, StyleSheet } from "react-native"
import { useEffect } from "react";

import Animated, { useSharedValue, useAnimatedStyle,
    withTiming, withDelay, withSequence, cancelAnimation
 } from "react-native-reanimated";



const Success = (props) => {

    const opacity = useSharedValue(0);
    const translateY = useSharedValue(-50);

    useEffect(() => {

        if (!props.success) return;
        if(props.success.message.length === 0) return;

        cancelAnimation(opacity);
        cancelAnimation(translateY);

        opacity.value = withSequence(
        withTiming(1, { duration: 500 }), 
        withDelay(1000, withTiming(0, { duration: 500 })) 
        );

        translateY.value = withSequence(
        withTiming(-50, { duration: 500 }), 
        withDelay(1000, withTiming(50, { duration: 500 })) 
        );
    }, [props.success]);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            opacity: opacity.value,
            transform: [{ translateY: translateY.value }],
        };
    });


    return (
        <Animated.View style={[styles.container, animatedStyle]}>
            <Text style={styles.text}>{props.success.message}</Text>
        </Animated.View>
    )
}



const styles = StyleSheet.create({
    container: {
        position: "absolute",
        bottom: 0,
        alignSelf: "center",
        width: "80%",
        height: 50,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#2ad677",
        borderColor: "#000000",
        borderStyle: "solid",
        borderWidth: 1,
        zIndex: 10
    },
    text: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#ffffff",
        textAlign: "center", 
        width: "100%"        
    }
});


export default Success