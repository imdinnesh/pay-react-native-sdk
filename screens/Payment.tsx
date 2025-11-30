import {
    Alert,
    Button,
    NativeEventEmitter,
    PermissionsAndroid,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import PayUBizSdk from 'payu-non-seam-less-react';
import { sha512 } from 'js-sha512';
import { EmitterSubscription } from 'react-native';

// Type definitions
interface PaymentResponse {
    merchantResponse: any;
    payuResponse: any;
}

interface PaymentCancelEvent {
    isTxnInitiated: boolean;
}

interface HashEvent {
    hashName: string;
    hashString: string;
}

interface CartDetail {
    [key: string]: string;
}

interface PaymentModeOrder {
    [key: string]: string;
}

interface AdditionalParam {
    udf1: string;
    udf2: string;
    udf3: string;
    udf4: string;
    udf5: string;
    walletUrn: string;
}

interface PayUPaymentParams {
    key: string;
    transactionId: string;
    amount: string;
    productInfo: string;
    firstName: string;
    email: string;
    phone: string;
    ios_surl: string;
    ios_furl: string;
    android_surl: string;
    android_furl: string;
    environment: string;
    userCredential: string;
    additionalParam: AdditionalParam;
}

interface PayUCheckoutProConfig {
    primaryColor: string;
    secondaryColor: string;
    merchantName: string;
    merchantLogo: string;
    showExitConfirmationOnCheckoutScreen: boolean;
    showExitConfirmationOnPaymentScreen: boolean;
    cartDetails: CartDetail[];
    paymentModesOrder: PaymentModeOrder[];
    surePayCount: number;
    merchantResponseTimeout: number;
    autoSelectOtp: boolean;
    autoApprove: boolean;
    merchantSMSPermission: boolean;
    showCbToolbar: boolean;
}

interface PaymentParams {
    payUPaymentParams: PayUPaymentParams;
    payUCheckoutProConfig: PayUCheckoutProConfig;
}

const PaymentScreen: React.FC = () => {
    const [key, setKey] = useState<string>('');
    const [merchantSalt, setMerchantSalt] = useState<string>('');

    const [amount, setAmount] = useState<string>('20');
    const [productInfo, setProductInfo] = useState<string>('food order');
    const [firstName, setFirstName] = useState<string>('Anirban');

    const [email, setEmail] = useState<string>('dineshmajhidkm@gmail.com');
    const [phone, setPhone] = useState<string>('9861487944');

    const [ios_surl, setIosSurl] = useState<string>(
        'https://success-nine.vercel.app'
    );
    const [ios_furl, setIosFurl] = useState<string>(
        'https://failure-kohl.vercel.app'
    );
    const [environment, setEnvironment] = useState<string>('1');
    const [android_surl, setAndroidSurl] = useState<string>(
        'https://success-nine.vercel.app'
    );
    const [android_furl, setAndroidFurl] = useState<string>(
        'https://failure-kohl.vercel.app'
    );

    const [udf1, setUdf1] = useState<string>('udf1s');
    const [udf2, setUdf2] = useState<string>('udf2');
    const [udf3, setUdf3] = useState<string>('udf3');
    const [udf4, setUdf4] = useState<string>('udf4');
    const [udf5, setUdf5] = useState<string>('udf5');

    const [showCbToolbar, setShowCbToolbar] = useState<boolean>(true);
    const [userCredential, setUserCredential] = useState<string>('');
    const [primaryColor, setPrimaryColor] = useState<string>('#4c31ae');

    const [secondaryColor, setSecondaryColor] = useState<string>('#022daf');
    const [merchantName, setMerchantName] = useState<string>('DEMO PAY U');
    const [merchantLogo, setMerchantLogo] = useState<string>('');

    const [cartDetails, setCartDetails] = useState<CartDetail[]>([
        { Order: 'Food Order' },
        { 'order Id': '123456' },
        { 'Shop name': 'Food Shop' },
    ]);
    const [paymentModesOrder, setPaymentModesOrder] = useState<PaymentModeOrder[]>([
        { UPI: 'TEZ' },
        { Wallets: 'PAYTM' },
        { EMI: '' },
        { Wallets: 'PHONEPE' },
    ]);
    const [surePayCount, setSurePayCount] = useState<number>(1);
    const [merchantResponseTimeout, setMerchantResponseTimeout] = useState<number>(10000);
    const [autoApprove, setAutoApprove] = useState<boolean>(false);
    const [merchantSMSPermission, setMerchantSMSPermission] = useState<boolean>(false);
    const [
        showExitConfirmationOnCheckoutScreen,
        setShowExitConfirmationOnCheckoutScreen,
    ] = useState<boolean>(true);
    const [
        showExitConfirmationOnPaymentScreen,
        setShowExitConfirmationOnPaymentScreen,
    ] = useState<boolean>(true);

    const [autoSelectOtp, setAutoSelectOtp] = useState<boolean>(true);

    const requestSMSPermission = async (): Promise<void> => {
        try {
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
                {
                    title: 'PayU SMS Permission',
                    message:
                        'Pay U Demo App needs access to your sms to autofill OTP on Bank Pages',
                    buttonNeutral: 'Ask Me Later',
                    buttonNegative: 'Cancel',
                    buttonPositive: 'OK',
                }
            );
            if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                console.log('SMS Permission Granted!');
            } else {
                console.log('SMS Permission Denied');
            }
        } catch (err) {
            console.warn(err);
        }
    };

    const displayAlert = (title: string, value: string): void => {
        Alert.alert(title, value);
    };

    const onPaymentSuccess = (e: PaymentResponse): void => {
        console.log(e.merchantResponse);
        console.log(e.payuResponse);
        displayAlert('onPaymentSuccess', 'Payment success');
    };

    const onPaymentFailure = (e: PaymentResponse): void => {
        console.log(e.merchantResponse);
        console.log(e.payuResponse);
        displayAlert('onPaymentFailure', JSON.stringify(e));
    };

    const onPaymentCancel = (e: PaymentCancelEvent): void => {
        console.log('onPaymentCancel isTxnInitiated -' + e.isTxnInitiated);
        displayAlert('onPaymentCancel', JSON.stringify(e));
    };

    const onError = (e: any): void => {
        displayAlert('onError', JSON.stringify(e));
    };

    const calculateHash = (data: string): string => {
        console.log(data);
        const result = sha512(data);
        console.log(result);
        return result;
    };

    const sendBackHash = (hashName: string, hashData: string): void => {
        const hashValue = calculateHash(hashData);
        const result = { [hashName]: hashValue };
        console.log(result);
        PayUBizSdk.hashGenerated(result);
    };

    const generateHash = (e: HashEvent): void => {
        console.log(e.hashName);
        console.log(e.hashString);
        sendBackHash(e.hashName, e.hashString + merchantSalt);
    };

    useEffect(() => {
        const eventEmitter = new NativeEventEmitter(PayUBizSdk);
        const payUOnPaymentSuccess: EmitterSubscription = eventEmitter.addListener(
            'onPaymentSuccess',
            onPaymentSuccess
        );
        const payUOnPaymentFailure: EmitterSubscription = eventEmitter.addListener(
            'onPaymentFailure',
            onPaymentFailure
        );
        const payUOnPaymentCancel: EmitterSubscription = eventEmitter.addListener(
            'onPaymentCancel',
            onPaymentCancel
        );
        const payUOnError: EmitterSubscription = eventEmitter.addListener('onError', onError);
        const payUGenerateHash: EmitterSubscription = eventEmitter.addListener(
            'generateHash',
            generateHash
        );

        // Unregister eventEmitters here
        return () => {
            console.log('Unsubscribed!!!!');
            payUOnPaymentSuccess.remove();
            payUOnPaymentFailure.remove();
            payUOnPaymentCancel.remove();
            payUOnError.remove();
            payUGenerateHash.remove();
        };
    }, [merchantSalt]);

    const createPaymentParams = (): PaymentParams => {
        const txnid = new Date().getTime().toString();
        const payUPaymentParams: PayUPaymentParams = {
            key: key,
            transactionId: txnid,
            amount: amount,
            productInfo: productInfo,
            firstName: firstName,
            email: email,
            phone: phone,
            ios_surl: ios_surl,
            ios_furl: ios_furl,
            android_surl: android_surl,
            android_furl: android_furl,
            environment: environment,
            userCredential: userCredential,
            additionalParam: {
                udf1: udf1,
                udf2: udf2,
                udf3: udf3,
                udf4: udf4,
                udf5: udf5,
                walletUrn: '100000',
            },
        };
        const payUCheckoutProConfig: PayUCheckoutProConfig = {
            primaryColor: primaryColor,
            secondaryColor: secondaryColor,
            merchantName: merchantName,
            merchantLogo: merchantLogo,
            showExitConfirmationOnCheckoutScreen: showExitConfirmationOnCheckoutScreen,
            showExitConfirmationOnPaymentScreen: showExitConfirmationOnPaymentScreen,
            cartDetails: cartDetails,
            paymentModesOrder: paymentModesOrder,
            surePayCount: surePayCount,
            merchantResponseTimeout: merchantResponseTimeout,
            autoSelectOtp: autoSelectOtp,
            autoApprove: autoApprove,
            merchantSMSPermission: merchantSMSPermission,
            showCbToolbar: showCbToolbar,
        };
        return {
            payUPaymentParams: payUPaymentParams,
            payUCheckoutProConfig: payUCheckoutProConfig,
        };
    };

    const launchPayUPayment = (): void => {
        PayUBizSdk.openCheckoutScreen(createPaymentParams());
    };

    return (
        <View>
            <Text style={{ fontSize: 20, marginVertical: 20 }}>
                Your payable Amount is {amount}
            </Text>
            <Button title="Pay Now" onPress={launchPayUPayment} />
        </View>
    );
};

export default PaymentScreen;

const styles = StyleSheet.create({});