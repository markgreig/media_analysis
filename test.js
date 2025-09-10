document.addEventListener('DOMContentLoaded', () => {
    const testResult = document.getElementById('testResult');

    // 1. Initialize the app
    const app = new MediaAnalysisPlatform();

    // 2. Create a dataset that will result in a negative average sentiment
    const testData = [
        { date: "2024-02-27", sentiment_score: -0.041479 },
        { date: "2024-02-22", sentiment_score: 0.230230 }, // one positive to make it more realistic
        { date: "2024-02-14", sentiment_score: -0.139025 },
        { date: "2024-02-17", sentiment_score: -0.168686 },
        { date: "2024-02-05", sentiment_score: -0.331900 },
        { date: "2024-02-06", sentiment_score: -0.242548 }
    ];
    // Average sentiment for 2024-02 should be approx -0.115

    // 3. Process the data
    app.processedData = testData.map(row => ({
        date: new Date(row.date),
        sentiment_score: row.sentiment_score
    }));

    // 4. Create the chart
    app.createSentimentOverTimeChart();

    // 5. Check the chart's y-axis
    // A short delay to allow the chart to render
    setTimeout(() => {
        const chart = app.charts.sentimentOverTime;
        if (chart) {
            const yAxis = chart.scales.y;
            if (yAxis.min < 0) {
                testResult.innerHTML = '<p style="color: green;">Test Passed: Y-axis can show negative values.</p>';
                console.log('Test Passed');
            } else {
                testResult.innerHTML = '<p style="color: red;">Test Failed: Y-axis minimum is not less than 0.</p>';
                console.error('Test Failed. Y-axis min:', yAxis.min);
            }
        } else {
            testResult.innerHTML = '<p style="color: orange;">Test Warning: Chart not found.</p>';
            console.warn('Chart not found');
        }
    }, 500); // 500ms delay for chart animation
});
