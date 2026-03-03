import * as vscode from 'vscode';
import * as path from 'path';
import * as os from 'os';

export function activate(context: vscode.ExtensionContext) {
	console.log('Faaah Terminal extension is now active!');

	// Watch for terminal shell execution end events
	const executionEndDisposable = vscode.window.onDidEndTerminalShellExecution((event) => {
		const terminal = event.terminal;
		const execution = event.execution;
		const exitCode = event.exitCode;

		console.log(`Command executed: ${execution.commandLine.value}`);
		console.log(`Exit code: ${exitCode}`);

		// If exit code is non-zero, play the selected sound
		if (exitCode !== 0 && exitCode !== undefined) {
			playErrorSound(context);
		}
	});

	context.subscriptions.push(executionEndDisposable);
}

function playErrorSound(context: vscode.ExtensionContext) {
	// Get user's sound preference from settings
	const config = vscode.workspace.getConfiguration('faaahTerminal');
	const soundEffect = config.get<string>('soundEffect', 'faaahh');
	const soundFileName = `${soundEffect}.mp3`;
	const soundPath = path.join(context.extensionPath, 'media', soundFileName);

	const { spawn } = require('child_process');

	// Different platforms have different audio players available
	const platform = os.platform();
	let cmd: string;
	let args: string[] = [];

	if (platform === 'darwin') {
		// macOS - use afplay
		cmd = 'afplay';
		args = [soundPath];
	} else if (platform === 'win32') {
		// Windows - use PowerShell for async playback
		cmd = 'powershell.exe';
		args = ['-NoProfile', '-Command', `(New-Object Media.SoundPlayer '${soundPath}').PlayAsync()`];
	} else {
		// Linux - try various options
		if (commandExists('paplay')) {
			cmd = 'paplay';
			args = [soundPath];
		} else if (commandExists('aplay')) {
			cmd = 'aplay';
			args = [soundPath];
		} else {
			cmd = 'ffplay';
			args = ['-nodisp', '-autoexit', soundPath];
		}
	}

	// Spawn process detached to avoid blocking and delay
	const audioProcess = spawn(cmd, args, {
		detached: true,
		stdio: 'ignore'
	});
	audioProcess.unref();

	// Also show a subtle notification
	vscode.window.showInformationMessage('😱 Command failed - Playing sound!', { modal: false });
}

function commandExists(command: string): boolean {
	const { execSync } = require('child_process');
	try {
		execSync(`which ${command}`, { stdio: 'ignore' });
		return true;
	} catch {
		return false;
	}
}

// This method is called when your extension is deactivated
export function deactivate() {}
