
var messageInput = document.getElementById('messageInput');
var sendBtn = document.getElementById('sendBtn');
var logBox = document.getElementById('logBox');
var topicName = 'student/casa0017/chat'; // 预定义话题名称
var isConnected = false;

// 清空初始的示例日志
logBox.innerHTML = '';

// 添加启动日志
logMessage('info', 'MQTT聊天室启动中...');

// 连接到MQTT broker
var client = mqtt.connect('ws://mqtt.cetools.org:8080');

client.on('connect', function () {
    console.log('MQTT连接成功');
    isConnected = true;
    logMessage('success', '已连接到MQTT服务器 (wss://mqtt.cetools.org:8080)');

    // 订阅话题，使用QoS 2确保能接收所有等级的消息
    client.subscribe(topicName, { qos: 2 }, function (err) {
        if (!err) {
            logMessage('info', '已订阅话题: ' + topicName + ' (QoS: 2)');
            console.log('订阅成功: ' + topicName + ', QoS: 2');

            // 延迟发送连接确认消息，确保订阅已生效
            setTimeout(function () {
                var welcomeMsg = '用户已连接到聊天室 [' + new Date().toLocaleTimeString() + ']';
                client.publish(topicName, welcomeMsg, { qos: 1 }, function (pubErr) {
                    if (!pubErr) {
                        logMessage('info', '发送连接确认消息');
                        console.log('发送欢迎消息:', welcomeMsg);
                    } else {
                        console.error('发送欢迎消息失败:', pubErr);
                    }
                });
            }, 1000);
        } else {
            logMessage('error', '订阅失败: ' + err.message);
            console.error('订阅失败:', err);
        }
    });
});

// 添加连接错误处理
client.on('error', function (error) {
    console.error('连接错误:', error);
    logMessage('error', '连接错误: ' + error.message);
    isConnected = false;
});

// 添加断开连接处理
client.on('disconnect', function () {
    console.log('disconnected');
    logMessage('warning', '与服务器断开连接');
    isConnected = false;
});

client.on('message', function (topic, message, packet) {
    // message is Buffer
    var messageText = message.toString();
    console.log('========== 收到MQTT消息 ==========');
    console.log('话题:', topic);
    console.log('消息内容:', messageText);
    console.log('消息长度:', messageText.length);
    console.log('接收时间:', new Date().toLocaleTimeString());

    // 尝试显示消息的QoS信息（如果可用）
    if (packet && packet.qos !== undefined) {
        console.log('消息QoS:', packet.qos);
        logMessage('success', '收到 (QoS:' + packet.qos + '): ' + messageText);
    } else {
        console.log('QoS信息不可用');
        logMessage('success', '收到: ' + messageText);
    }
    console.log('=====================================');

    // 注释掉 client.end() 以保持连接，继续接收消息
    // client.end();
});


sendBtn.addEventListener('click', function () {
    var message = messageInput.value.trim();
    if (!message) {
        logMessage('warning', '请输入消息内容');
        return;
    }

    if (!isConnected) {
        logMessage('error', '未连接到服务器，无法发送消息');
        return;
    }

    try {
        console.log('准备发送消息到 ' + topicName + ':', message);
        console.log('当前客户端连接状态:', client.connected);

        // 使用QoS 1确保消息传递
        client.publish(topicName, message, { qos: 1 }, function (err) {
            if (err) {
                console.error('发送消息失败:', err);
                logMessage('error', '发送失败: ' + err.message);
            } else {
                console.log('消息发送成功 (QoS: 1):', message);
                logMessage('info', '发送成功: ' + message);
                console.log('等待从服务器接收回显消息...');
            }
        });
        messageInput.value = '';
    } catch (error) {
        console.error('发送异常:', error);
        logMessage('error', '发送异常: ' + error.message);
    }
});

// 添加回车键发送功能
messageInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        sendBtn.click();
    }
});

// 调试功能：添加全局测试函数
window.testMQTT = function () {
    console.log('=== MQTT 调试信息 ===');
    console.log('连接状态:', isConnected);
    console.log('客户端对象:', client);
    console.log('客户端已连接:', client.connected);

    if (isConnected) {
        var testMsg = '测试消息 ' + Date.now();
        client.publish(topicName, testMsg, { qos: 1 }, function (err) {
            if (!err) {
                console.log('测试消息发送成功:', testMsg);
            } else {
                console.error('测试消息发送失败:', err);
            }
        });
        logMessage('info', '发送测试消息: ' + testMsg);
        console.log('发送测试消息到 ' + topicName + ':', testMsg);
    } else {
        logMessage('warning', '未连接，无法发送测试消息');
    }
};

// 测试不同QoS等级的消息发送
window.testQoS = function () {
    if (!isConnected) {
        logMessage('warning', '未连接，无法发送测试消息');
        return;
    }

    var timestamp = Date.now();

    // 发送QoS 0消息
    client.publish(topicName, 'QoS 0 测试消息 ' + timestamp, { qos: 0 }, function (err) {
        if (!err) {
            console.log('QoS 0 消息发送成功');
            logMessage('info', '发送 QoS 0 消息');
        }
    });

    // 发送QoS 1消息
    setTimeout(function () {
        client.publish(topicName, 'QoS 1 测试消息 ' + timestamp, { qos: 1 }, function (err) {
            if (!err) {
                console.log('QoS 1 消息发送成功');
                logMessage('info', '发送 QoS 1 消息');
            }
        });
    }, 500);

    // 发送QoS 2消息
    setTimeout(function () {
        client.publish(topicName, 'QoS 2 测试消息 ' + timestamp, { qos: 2 }, function (err) {
            if (!err) {
                console.log('QoS 2 消息发送成功');
                logMessage('info', '发送 QoS 2 消息');
            }
        });
    }, 1000);

    console.log('已发送三种QoS等级的测试消息');
};

// 页面加载完成后的调试信息
console.log('页面加载完成，开始连接MQTT...');

function logMessage(type, message) {
    var entry = document.createElement('div');
    entry.className = 'log-entry ' + type;

    // 格式化时间戳 - 更易读的格式
    var now = new Date();
    var timestamp = now.getHours().toString().padStart(2, '0') + ':' +
        now.getMinutes().toString().padStart(2, '0') + ':' +
        now.getSeconds().toString().padStart(2, '0');

    entry.innerHTML = '<span class="timestamp">[' + timestamp + ']</span> <span class="message">' + message + '</span>';
    logBox.appendChild(entry);

    // 自动滚动到底部
    logBox.scrollTop = logBox.scrollHeight;

    // 限制日志条目数量，避免内存泄漏
    if (logBox.children.length > 100) {
        logBox.removeChild(logBox.firstChild);
    }
}