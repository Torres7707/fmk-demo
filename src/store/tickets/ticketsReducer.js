import {
  TICKET_CREATE_SUCCESS,
  TICKET_DELETE_SUCCESS,
  TICKETS_LOAD_FAILURE,
  TICKETS_LOAD_REQUEST,
  TICKETS_LOAD_SUCCESS,
  TICKET_SELECT,
  TICKET_UPDATE_SUCCESS,
} from './actions';

const initialState = {
  items: [],
  loading: false,
  error: null,
  selectedId: null,
};

export default function ticketsReducer(state = initialState, action) {
  switch (action.type) {
    case TICKETS_LOAD_REQUEST:
      return { ...state, loading: true, error: null };
    case TICKETS_LOAD_SUCCESS:
      return { ...state, loading: false, error: null, items: action.payload || [] };
    case TICKETS_LOAD_FAILURE:
      return { ...state, loading: false, error: action.payload };
    case TICKET_CREATE_SUCCESS:
      return { ...state, items: [action.payload, ...state.items] };
    case TICKET_UPDATE_SUCCESS: {
      const updated = action.payload;
      return {
        ...state,
        items: state.items.map((item) => (item.id === updated.id ? updated : item)),
      };
    }
    case TICKET_DELETE_SUCCESS:
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
        selectedId: state.selectedId === action.payload ? null : state.selectedId,
      };
    case TICKET_SELECT:
      return { ...state, selectedId: action.payload };
    default:
      return state;
  }
}
