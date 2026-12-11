import type { INodeProperties } from 'n8n-workflow';
import { bodyField, chatIdField, show } from './shared';

const R = 'otp';
const otp = (endpoint: string) => ({ request: { method: 'POST' as const, url: `=/otp/v2/{{ toPathSegment($credentials.instanceId) }}/${endpoint}` } });

export const otpDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: [R] } },
		options: [
			{
				name: 'Create Sign-In Link',
				value: 'generateLink',
				action: 'Create sign in link',
				description: 'Make a link that opens WhatsApp with a prefilled message. The user is verified when they send it.',
				// The API rejects the request (422) unless the expiry and all four messages are present.
				routing: {
					request: {
						...otp('generate-link').request,
						body: {
							expires: 1800,
							message: {
								prompt: 'Send me my login link',
								success: 'Here is your link: {link}',
								failed: 'Login failed, please try again later.',
								expired: 'This link has expired. Please request another one.',
							},
						},
					},
				},
			},
			{
				name: 'Send Code',
				value: 'requestCode',
				action: 'Send OTP code',
				description: 'Send a one-time code over WhatsApp',
				// The API rejects the request (422) unless all three code options are present.
				routing: { request: { ...otp('request-code').request, body: { useNumber: true, useLetter: false, allCapital: false } } },
			},
			{ name: 'Verify Code', value: 'validateCode', action: 'Verify OTP code', description: 'Check the code the user typed', routing: otp('validate-code') },
		],
		default: 'requestCode',
	},
	chatIdField(R, ['requestCode', 'validateCode', 'generateLink']),
	bodyField({ displayName: 'Code', name: 'code', type: 'string', default: '', required: true, description: 'The code the user typed' }, ['validateCode'], R),
	// The API rejects both operations without a name, and sign-in links without callback URLs, although its docs mark them optional.
	bodyField({ displayName: 'App Name', name: 'appName', type: 'string', default: '', required: true, placeholder: 'e.g. Acme', description: 'Name shown in the WhatsApp messages' }, ['requestCode', 'generateLink'], R, 'name'),
	bodyField({ displayName: 'Success Callback URL', name: 'successCallback', type: 'string', default: '', required: true, placeholder: 'e.g. https://example.com/otp/success', description: 'Hypersender calls this URL when the user sends the message' }, ['generateLink'], R, 'callback.success'),
	bodyField({ displayName: 'Failed Callback URL', name: 'failedCallback', type: 'string', default: '', required: true, placeholder: 'e.g. https://example.com/otp/failed', description: 'Hypersender calls this URL when the sign-in fails or expires' }, ['generateLink'], R, 'callback.failed'),
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show(R, ['requestCode', 'generateLink']),
		options: [
			{ displayName: 'Capital Letters Only', name: 'allCapital', type: 'boolean', default: false, description: 'Whether letters in the code are all capitals. Applies when Use Letters is on.', displayOptions: { show: { '/operation': ['requestCode'] } }, routing: { send: { type: 'body', property: 'allCapital' } } },
			{ displayName: 'Code Length', name: 'length', type: 'number', default: 6, displayOptions: { show: { '/operation': ['requestCode'] } }, routing: { send: { type: 'body', property: 'length' } } },
			{ displayName: 'Expired Message', name: 'expiredMessage', type: 'string', default: 'This link has expired. Please request another one.', displayOptions: { show: { '/operation': ['generateLink'] } }, routing: { send: { type: 'body', property: 'message.expired' } } },
			{ displayName: 'Expires After (Seconds)', name: 'expires', type: 'number', default: 300, routing: { send: { type: 'body', property: 'expires' } } },
			{ displayName: 'Failed Message', name: 'failedMessage', type: 'string', default: 'Login failed, please try again later.', displayOptions: { show: { '/operation': ['generateLink'] } }, routing: { send: { type: 'body', property: 'message.failed' } } },
			{ displayName: 'Prompt Message', name: 'promptMessage', type: 'string', default: 'Send me my login link', description: 'The message the user sends from WhatsApp', displayOptions: { show: { '/operation': ['generateLink'] } }, routing: { send: { type: 'body', property: 'message.prompt' } } },
			{ displayName: 'Success Message', name: 'successMessage', type: 'string', default: 'Here is your link: {link}', description: 'Sent back to the user. {link} is replaced with the sign-in link.', displayOptions: { show: { '/operation': ['generateLink'] } }, routing: { send: { type: 'body', property: 'message.success' } } },
			{ displayName: 'Use Letters', name: 'useLetter', type: 'boolean', default: false, description: 'Whether the code can contain letters', displayOptions: { show: { '/operation': ['requestCode'] } }, routing: { send: { type: 'body', property: 'useLetter' } } },
		],
	},
];
