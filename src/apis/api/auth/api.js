import axios from "axios";
import { convertAccessLevel } from "./utils.js";

// export const signup = async () => {
//     try {
//         const response = await axios.post(
//             process.env.REACT_APP_SIGNUP,
//             {
//                 email: 's_test@email.com',
//                 password: '1234',
//                 company: '',
//                 job: '',
//             },{
//                 headers: {}
//             }
//         )
//         // response exam
//         // "data": {
//         //     "message": "User created successfully",
//         //     "randomId": "xfSFVHqrCCYcvoma"
//         // },
//     } catch (error) {
//         console.error(`Error while calling signup api: ${error}`)
//     }
// }

export const signup = async (inputList, mallId = '', shopUserId = '') => {
    let payload = {};
    for (const [key, val] of Object.entries(inputList)) {
        payload[val.nameInput] = val.value;
    }

    try {
        const response = await axios.post(
            process.env.REACT_APP_SIGNUP_URL,
            {
                email: payload.email,
                password: payload.password,
                partnerCompanyName: payload.partnerCompanyName,
                mallUrl: payload.mallUrl,
                manager: payload.manager,
                cafe24MallId: mallId,
                cafe24UserId: shopUserId,
            },{
                headers: {}
            }
        )
        return response.data;
    } catch (error) {
        console.error(`Error while calling signup api: ${error}`)
    }
}

export const login = async (email, password) => {
    // temp code before GENT-968
    if (email === 'selentest@email.com') {
        return {
            randomId: 'selentest',
            clientId: 'test',
            accessLevel: 4,
            chatbotList: [
                {
                    chatbotName: 'test',
                    chatbotId: 1,
                }
            ]
        }
    } else {
        // og code part for login
        try {
            const response = await axios.post(
                process.env.REACT_APP_AUTH_URL,
                {
                    email: email,
                    password: password
                },{
                    headers: {}
                }
            )
            return response.data
            // const accessLevel = convertAccessLevel('Pro');
            // return {
            //     randomId: response.data.randomId,
            //     clientId: 'dlst',
            //     accessLevel: accessLevel,
            //     chatbotList: [
            //         {
            //             chatbotName: 'test',
            //             chatbotId: 1,
            //         }
            //     ]
            // }
        } catch (error) {
            console.error(`Error while calling login api: ${error}`)
        }
    }
}

export const loginTest = async () => {
    try {
        const response = await axios.post(
            process.env.REACT_APP_AUTH_URL,
            {
                email: 'gentoo@gentoo.com',
                password: 'gentoo'
            },{
                headers: {}
            }
        )
        console.log('loginTest api res: ', response.data);
    } catch(error) {
        console.error(`Error while calling loginTest API: ${error}`)
    }
}