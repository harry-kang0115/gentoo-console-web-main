import axios from "axios";

export const signup = async () => {
    try {
        const response = await axios.post(
            'https://9hlewjyif9.execute-api.ap-northeast-2.amazonaws.com/dev/signup',
            {
                email: 's_test@email.com',
                password: '1234',
                company: '',
                job: '',
            },{
                headers: {}
            }
        )
        console.log('signup api res, ', response.data);
        // response exam
        // "data": {
        //     "message": "User created successfully",
        //     "randomId": "xfSFVHqrCCYcvoma"
        // },
    } catch (error) {
        console.error(`Error while calling signup api: ${error}`)
    }
}

export const login = async (email, password) => {
    try {
        const response = await axios.post(
            'https://9hlewjyif9.execute-api.ap-northeast-2.amazonaws.com/dev/login',
            {
                email: email,
                password: password
            },{
                headers: {}
            }
        )

        console.log('login api res, ', response.data.data);
        return response.data.data
    } catch (error) {
        console.error(`Error while calling login api: ${error}`)
    }
}