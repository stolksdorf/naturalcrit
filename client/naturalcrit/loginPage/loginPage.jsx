import React, { useState, useEffect } from 'react';
import AccountActions from '../account.actions.js';
import AuthForm from './authForm.jsx';
import NaturalCritIcon from '../../assets/svg/naturalcritLogo.jsx';

import './loginPage.less';

const RedirectLocation = 'NC-REDIRECT-URL';

// linking a google account has an issue i am not inclined to solve at time of writing this:
// If the google signup is done before the account is created, the route takes it through token.js and passport_setup.js
// If the google Signup is done when already logged in, to link the account, a whole another route is taken, via the account model's jwt
// function, and the `/link` route. Don't ask me why, i'm the front end guy. This should be fixed by someone who understands the whole shebang.
// - 5e-Cleric

const LoginPage = ({ redirect = '', user = null })=>{
	const [view, setView] = useState('login'); // 'login' or 'signup'
	const onlySignedWithGoogle = !user?.username && user?.googleId;

	useEffect(()=>{
		if (!redirect) {
			window.sessionStorage.removeItem(RedirectLocation);
		} else {
			window.sessionStorage.setItem(RedirectLocation, redirect);
		}
	}, [redirect]);

	const redirectTo = ()=>{
		window.location.href = redirect || '/';
	};
	const handleLoginSignup = async (username, password)=>{
		if (view === 'login') {
			await AccountActions.login(username, password);
		} else {
			await AccountActions.signup(username, password);
		}

		if (onlySignedWithGoogle) {
			await AccountActions.linkGoogle(username, password, user);
		}

		redirectTo();
	};

	const linkGoogle = ()=>{
		if (user) {
			if (
				!confirm(
					`You are currently logged in as ${user.username}. ` +
						`Do you want to link this user to a Google account? ` +
						`This will allow you to access the Homebrewery with your ` +
						`Google account and back up your files to Google Drive.`,
				)
			)
				return;
		}
		window.location.href = '/auth/google';
	};

	const renderLoggedWithGoogle = ()=>{
		if (!onlySignedWithGoogle) return null;
		return (
			<p>
				To finish linking your Google account to the Homebrewery, please create a user ID
				<br />
				for the Homebrewery below (or sign in to an existing Homebrewery account).
				<br />
				<br />
				You will only need to complete this step once. After your Google account is linked,
				<br />
				you will be able to access the Homebrewery with your Google account.
			</p>
		);
	};

	const renderLoggedIn = ()=>{
		if (!user) return null;

		if (!user.googleId) {
			return (
				<small>
					You are logged in as {user.username}.{' '}
					<a href='#' onClick={()=>(window.location = '/logout')}>
						logout.
					</a>
				</small>
			);
		} else {
			return (
				<small>
					You are logged in via Google as {user.username}.{' '}
					<a href='#' onClick={()=>(window.location = '/logout')}>
						logout.
					</a>
				</small>
			);
		}
	};

	return (
		<div className='page loginPage'>
			<NaturalCritIcon />

			{renderLoggedWithGoogle()}
			<div className='content'>
				<div className='switchView'>
					<div className={`login${view === 'login' ? ' selected' : ''}`} onClick={()=>setView('login')}>
						<i className='fa fa-sign-in' /> Login
					</div>
					<div className={`signup${view === 'signup' ? ' selected' : ''}`} onClick={()=>setView('signup')}>
						<i className='fa fa-user-plus' /> Signup
					</div>
				</div>
				<AuthForm
					onSubmit={handleLoginSignup}
					onCheckUsername={view === 'signup' ? AccountActions.checkUsername : null}
					buttonText={view === 'login' ? 'Login' : 'Signup'}
				/>
				<div className='divider'>⎯⎯ OR ⎯⎯</div>
				<button className='google' onClick={linkGoogle}></button>
			</div>
			<br />
			<br />
			<br />
			<br />
			{renderLoggedIn()}
		</div>
	);
};

export default LoginPage;
