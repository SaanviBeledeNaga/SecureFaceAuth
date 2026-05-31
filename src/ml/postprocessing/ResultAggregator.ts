export class ResultAggregator {
  static aggregate(results: any[]) {
    // Utility for aggregating multiple frames of data
    return results[results.length - 1];
  }
}
