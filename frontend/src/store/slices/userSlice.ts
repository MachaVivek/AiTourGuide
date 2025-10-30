import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit';

export interface IUserState{
    id: string | null;
    name: string | null;
    lastName: string | null;
    email: string | null;
    phoneNumber: string | null;
    bio: string | null;
    interests: string[] | null;
    dob: string | null;
    gender: string | null;
    otherInfo: string | null;
}

const initialState: IUserState = {
    id: null,
    name: null,
    lastName: null,
    email: null,
    phoneNumber: null,
    bio: null,
    interests: null,
    dob: null,
    gender: null,
    otherInfo: null,
}

const userSlice = createSlice({
  name: 'counter',
  initialState,
  reducers: {
    clearUser: (state) => {
        state.id = null,
        state.name = null,
        state.lastName = null,
        state.email = null,
        state.phoneNumber = null,
        state.bio = null,
        state.interests = null,
        state.dob = null,
        state.gender = null,
        state.otherInfo = null
    },
    setUser: (state, action: PayloadAction<IUserState>) => {
        const {id, name, lastName, email, phoneNumber, bio, interests, dob, gender, otherInfo} = action.payload;
        state.id = id,
        state.name = name,
        state.lastName = lastName,
        state.email = email,
        state.phoneNumber = phoneNumber,
        state.bio = bio,
        state.interests = interests,
        state.dob = dob,
        state.gender = gender,
        state.otherInfo = otherInfo
    },
  },
})

export const { setUser, clearUser } = userSlice.actions
export default userSlice.reducer
