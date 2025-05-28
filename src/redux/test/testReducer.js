import { GET_INIT_EXAM_DATA } from './testTypes.js';

const initialState = {
  example: [],
};

// biome-ignore lint/style/useDefaultParameterLast: Redux reducer는 state, action 순서를 유지해야 함
const testReducer = (state = initialState, action) => {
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
