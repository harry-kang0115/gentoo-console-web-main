import { GET_INIT_EXAM_DATA } from "./testTypes"

export const getInitExamData = (newState) => {
    return {
        type: GET_INIT_EXAM_DATA,
        payload: newState,
    }
}