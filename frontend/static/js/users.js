// Users JavaScript

document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname === '/users') {
        loadFriendRequests();
    }
});

function sendFriendRequest(userId) {
    fetch('/api/user/friend-request', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ targetUserId: userId }),
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Friend request sent!');
        } else {
            alert(data.error || 'Failed to send friend request');
        }
    })
    .catch(error => {
        console.error('Error sending friend request:', error);
        alert('An error occurred. Please try again.');
    });
}

function loadFriendRequests() {
    fetch('/api/user/friend-requests')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayFriendRequests(data.data);
            }
        })
        .catch(error => {
            console.error('Error loading friend requests:', error);
        });
}

function displayFriendRequests(requests) {
    const container = document.getElementById('friend-requests');
    
    if (!requests || requests.length === 0) {
        container.innerHTML = '<p class="no-results">No pending friend requests</p>';
        return;
    }
    
    container.innerHTML = requests.map(request => `
        <div class="user-card friend-request-card">
            <div class="user-info">
                <h4>${request.username}</h4>
                <p>Wants to be your friend</p>
            </div>
            <div style="display: flex; gap: 10px;">
                <button onclick="acceptFriendRequest('${request.requestId}')" class="btn btn-primary btn-small">Accept</button>
                <button onclick="rejectFriendRequest('${request.requestId}')" class="btn btn-secondary btn-small">Reject</button>
            </div>
        </div>
    `).join('');
}

function acceptFriendRequest(requestId) {
    fetch(`/api/user/friend-request/${requestId}/accept`, {
        method: 'POST'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Friend request accepted!');
            loadFriendRequests();
        } else {
            alert(data.error || 'Failed to accept friend request');
        }
    })
    .catch(error => {
        console.error('Error accepting friend request:', error);
        alert('An error occurred. Please try again.');
    });
}

function rejectFriendRequest(requestId) {
    fetch(`/api/user/friend-request/${requestId}/reject`, {
        method: 'POST'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Friend request rejected');
            loadFriendRequests();
        } else {
            alert(data.error || 'Failed to reject friend request');
        }
    })
    .catch(error => {
        console.error('Error rejecting friend request:', error);
        alert('An error occurred. Please try again.');
    });
}

function removeFriend(friendId) {
    if (!confirm('Are you sure you want to remove this friend?')) {
        return;
    }
    
    fetch(`/api/user/friends/${friendId}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Friend removed');
            window.location.reload();
        } else {
            alert(data.error || 'Failed to remove friend');
        }
    })
    .catch(error => {
        console.error('Error removing friend:', error);
        alert('An error occurred. Please try again.');
    });
}