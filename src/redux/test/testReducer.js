import { GET_INIT_EXAM_DATA } from './testTypes.js';

const initialState = {
  example: [],
};

const testReducer = (action, state = initialState) => {
  switch (action.type) {
    case GET_INIT_EXAM_DATA:
      return {
        example: action.payload.example,
      };
    default:
      return state;
  }
};

export default testReducer;
