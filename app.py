import streamlit as st
import streamlit.components.v1 as components

st.set_page_config(
    page_title="Movie Ticket Booking",
    page_icon="🎬",
    layout="wide"
)

st.markdown("""
<style>
    #MainMenu {visibility: hidden;}
    header {visibility: hidden;}
    footer {visibility: hidden;}
    .stApp { background: #f9fafb; }
    section[data-testid="stSidebar"] { display: none; }
    .block-container { padding: 0 !important; }
</style>
""", unsafe_allow_html=True)

components.iframe("http://localhost:5173", height=1000, scrolling=True)